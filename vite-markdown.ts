import path from 'node:path';
import Shiki from '@shikijs/markdown-it';
import MarkdownIt from 'markdown-it';
import anchor from 'markdown-it-anchor';
import GitHubAlerts from 'markdown-it-github-alerts';
import type { Plugin } from 'vite';
import { parse as parseYaml } from 'yaml';
import { generateBlogOgImage } from './vite-blog-og';

export interface PostFrontmatter {
  title: string;
  date: string;
  updated?: string;
  description?: string;
  lang?: 'ja' | 'en';
  draft?: boolean;
  tags?: string[];
  slug?: string;
  image?: string;
  imageAlt?: string;
}

export interface PostTocItem {
  id: string;
  text: string;
  level: number;
}

export interface CompiledMarkdownPost {
  slug: string;
  frontmatter: PostFrontmatter;
  html: string;
  excerpt: string;
  toc: PostTocItem[];
  readingMinutes: number;
  ogImage?: string;
}

function slugifyHeading(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s\u3000]+/g, '-')
    .replace(/[^\p{L}\p{N}_-]/gu, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function splitFrontmatter(source: string): {
  data: Record<string, unknown>;
  body: string;
} {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
  if (!match) {
    return { data: {}, body: source };
  }

  const parsed = parseYaml(match[1]);
  const data =
    parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};

  return {
    data,
    body: source.slice(match[0].length),
  };
}

function extractExcerpt(markdown: string, maxLength = 140): string {
  const plain = markdown
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(
      /^>\s*\[!(?:NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][^\n]*(?:\r?\n>[^\n]*)*/gim,
      ' ',
    )
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^>+\s*/gm, '')
    .replace(/^#{1,6}\s+.*$/gm, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*_~]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/([。、！？）」』】])\s+/g, '$1')
    .trim();

  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength).trimEnd()}…`;
}

function estimateReadingMinutes(markdown: string): number {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~|-]/g, ' ');

  const cjkChars = (
    plain.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu) ??
    []
  ).length;
  const latinWords = (
    plain
      .replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu, ' ')
      .match(/[A-Za-z0-9]+/g) ?? []
  ).length;

  return Math.max(1, Math.round(cjkChars / 500 + latinWords / 200));
}

function extractSlugAndDate(filePath: string): {
  slug: string;
  inferredDate?: string;
} {
  const base = path.basename(filePath, '.md');
  const dated = /^(\d{4}-\d{2}-\d{2})-(.+)$/.exec(base);
  if (dated) {
    return {
      inferredDate: dated[1],
      slug: dated[2],
    };
  }
  return { slug: base };
}

function normalizeDate(value: unknown, fallback?: string): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }
  return fallback ?? '';
}

async function createMarkdownRenderer() {
  const md = new MarkdownIt({
    html: true,
    linkify: true,
    typographer: true,
  });

  md.use(await Shiki({ theme: 'vitesse-light' }));

  md.use(anchor, {
    slugify: slugifyHeading,
    permalink: anchor.permalink.ariaHidden({
      placement: 'before',
      class: 'header-anchor',
      symbol: '#',
    }),
  });

  md.use(GitHubAlerts);

  // Open external links in a new tab.
  const defaultLinkOpen =
    md.renderer.rules.link_open ??
    ((tokens, idx, options, _env, self) =>
      self.renderToken(tokens, idx, options));

  md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
    const token = tokens[idx];
    const href = String(token.attrGet('href') ?? '');
    if (/^https?:\/\//.test(href)) {
      token.attrSet('target', '_blank');
      token.attrSet('rel', 'noreferrer');
    }
    return defaultLinkOpen(tokens, idx, options, env, self);
  };

  return md;
}

export function markdownPlugin(): Plugin {
  let mdPromise: ReturnType<typeof createMarkdownRenderer> | undefined;
  let rootDir = process.cwd();

  const getRenderer = () => {
    mdPromise ??= createMarkdownRenderer();
    return mdPromise;
  };

  return {
    name: 'mugisus-markdown',
    enforce: 'pre',
    configResolved(config) {
      rootDir = config.root;
    },
    async transform(code, id) {
      if (!id.endsWith('.md')) return null;

      const md = await getRenderer();
      const { data, body } = splitFrontmatter(code);
      const { slug: fileSlug, inferredDate } = extractSlugAndDate(id);

      const env: Record<string, unknown> = {};
      const tokens = md.parse(body, env);
      const toc: PostTocItem[] = [];
      const usedIds = new Map<string, number>();

      for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i];
        if (token.type !== 'heading_open') continue;
        const level = Number(token.tag.slice(1));
        if (level < 2 || level > 3) continue;
        const inlineToken = tokens[i + 1];
        if (!inlineToken || inlineToken.type !== 'inline') continue;

        const text = inlineToken.content.trim();
        const baseId = slugifyHeading(text);
        if (!baseId) continue;

        const count = usedIds.get(baseId) ?? 0;
        usedIds.set(baseId, count + 1);
        const headingId = count === 0 ? baseId : `${baseId}-${count}`;

        toc.push({ id: headingId, text, level });
      }

      const html = md.renderer.render(tokens, md.options, env);
      const slug =
        typeof data.slug === 'string' && data.slug.trim()
          ? data.slug.trim()
          : fileSlug;

      const frontmatter: PostFrontmatter = {
        title:
          typeof data.title === 'string' && data.title.trim()
            ? data.title.trim()
            : slug,
        date: normalizeDate(data.date, inferredDate),
        updated: normalizeDate(data.updated ?? data.modified) || undefined,
        description:
          typeof data.description === 'string' && data.description.trim()
            ? data.description.trim()
            : undefined,
        lang: data.lang === 'en' ? 'en' : 'ja',
        draft: data.draft === true,
        tags: Array.isArray(data.tags)
          ? data.tags.filter((tag): tag is string => typeof tag === 'string')
          : undefined,
        slug,
        image:
          typeof data.image === 'string' && data.image.trim()
            ? data.image.trim()
            : undefined,
        imageAlt:
          typeof data.imageAlt === 'string' && data.imageAlt.trim()
            ? data.imageAlt.trim()
            : undefined,
      };

      const ogImage = frontmatter.image
        ? await generateBlogOgImage({
            slug,
            image: frontmatter.image,
            rootDir,
          })
        : undefined;

      const compiled: CompiledMarkdownPost = {
        slug,
        frontmatter,
        html,
        excerpt: extractExcerpt(body),
        toc,
        readingMinutes: estimateReadingMinutes(body),
        ogImage,
      };

      return {
        code: `export default ${JSON.stringify(compiled)};`,
        map: null,
      };
    },
  };
}
