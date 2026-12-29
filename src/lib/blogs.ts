import type { CompiledMarkdownPost } from '../../vite-markdown';

export type {
  CompiledMarkdownPost as BlogPost,
  PostFrontmatter as BlogFrontmatter,
  PostTocItem as BlogTocItem,
} from '../../vite-markdown';

const postModules = import.meta.glob<{ default: CompiledMarkdownPost }>(
  '~/content/blogs/*.md',
  { eager: true },
);

const allPosts: CompiledMarkdownPost[] = Object.values(postModules)
  .map((mod) => mod.default)
  .toSorted((a, b) => b.frontmatter.date.localeCompare(a.frontmatter.date));

const listedPosts: CompiledMarkdownPost[] = allPosts.filter(
  (post) => import.meta.env.DEV || !post.frontmatter.draft,
);

export function getAllPosts(): CompiledMarkdownPost[] {
  return listedPosts;
}

export function getPostBySlug(slug: string): CompiledMarkdownPost | undefined {
  return allPosts.find((post) => post.slug === slug);
}

const updatedAtFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function formatPostDate(date: string): string {
  return date.replaceAll('-', '.');
}

export function formatPostUpdatedAt(timestamp: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(timestamp)) {
    return formatPostDate(timestamp);
  }
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) {
    return formatPostDate(timestamp);
  }
  const parts = Object.fromEntries(
    updatedAtFormatter
      .formatToParts(parsed)
      .map((part) => [part.type, part.value]),
  );
  return `${parts.year}.${parts.month}.${parts.day}`;
}
