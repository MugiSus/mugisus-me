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

export function formatPostDate(date: string): string {
  return date.replaceAll('-', '.');
}
