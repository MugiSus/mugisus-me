import { getPostBySlug } from '~/lib/blogs';

const SITE_URL = 'https://mugisus.me';
const DEFAULT_TITLE = 'mugisus';
const DEFAULT_DESCRIPTION = 'A portfolio of mugisus';

export interface PageMeta {
  title: string;
  description: string;
  ogDescription: string;
  url: string;
  publishedTime?: string;
  modifiedTime?: string;
  noindex?: boolean;
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
}

function resolveMetaImage(image?: string): string | undefined {
  if (!image) return undefined;
  if (/^https?:\/\//.test(image)) return image;
  return `${SITE_URL}${image.startsWith('/') ? image : `/${image}`}`;
}

export function getPageMeta(pathname: string): PageMeta {
  const normalized =
    pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname;

  if (normalized.startsWith('/blogs/')) {
    const slug = decodeURIComponent(normalized.slice('/blogs/'.length));
    const post = getPostBySlug(slug);
    if (post) {
      const title = `${post.frontmatter.title} - ${DEFAULT_TITLE}`;
      const description = post.frontmatter.description?.trim() || post.excerpt;
      const rawImage = post.ogImage ?? post.frontmatter.image;
      return {
        title,
        description: description || DEFAULT_DESCRIPTION,
        ogDescription: description,
        url: `${SITE_URL}/blogs/${post.slug}`,
        publishedTime: post.frontmatter.date
          ? `${post.frontmatter.date}T00:00:00+09:00`
          : undefined,
        modifiedTime: post.frontmatter.updated
          ? /^\d{4}-\d{2}-\d{2}$/.test(post.frontmatter.updated)
            ? `${post.frontmatter.updated}T00:00:00+09:00`
            : post.frontmatter.updated
          : undefined,
        noindex: post.frontmatter.draft ? true : undefined,
        image: resolveMetaImage(rawImage),
        imageAlt: rawImage
          ? (post.frontmatter.imageAlt ?? post.frontmatter.title)
          : undefined,
        imageWidth: post.ogImage ? 1200 : undefined,
        imageHeight: post.ogImage ? 630 : undefined,
      };
    }
  }

  if (normalized === '/blogs') {
    return {
      title: `blogs - ${DEFAULT_TITLE}`,
      description: 'Blogs by mugisus',
      ogDescription: '',
      url: `${SITE_URL}/blogs`,
    };
  }

  if (normalized === '/works') {
    return {
      title: `works - ${DEFAULT_TITLE}`,
      description: 'Works by mugisus',
      ogDescription: '',
      url: `${SITE_URL}/works`,
    };
  }

  if (normalized === '/about') {
    return {
      title: `about - ${DEFAULT_TITLE}`,
      description: DEFAULT_DESCRIPTION,
      ogDescription: '',
      url: `${SITE_URL}/about`,
    };
  }

  return {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    ogDescription: '',
    url: `${SITE_URL}/`,
  };
}
