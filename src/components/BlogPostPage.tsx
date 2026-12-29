import { A } from '@solidjs/router';
import { RotateCwClockIcon, Undo2Icon } from 'lucide-solid';
import { For, Show } from 'solid-js';
import {
  formatPostDate,
  formatPostUpdatedAt,
  type BlogPost,
} from '~/lib/blogs';

interface BlogPostPageProps {
  post: BlogPost;
}

export default function BlogPostPage(props: BlogPostPageProps) {
  const updatedDate = () => {
    const updated = props.post.frontmatter.updated;
    if (!updated) return undefined;
    const formatted = formatPostUpdatedAt(updated);
    if (
      props.post.frontmatter.date &&
      formatted === formatPostDate(props.post.frontmatter.date)
    ) {
      return undefined;
    }
    return { raw: updated, formatted };
  };

  return (
    <main class='relative min-h-dvh px-page pt-28 pb-32 sm:pt-32'>
      <A
        href='/blogs'
        class='fixed top-0 left-0 z-10 m-page flex items-start gap-2 text-3xl'
      >
        <Undo2Icon stroke-width={1.5} size={32} aria-hidden='true' />
        Back
      </A>

      <div class='mx-auto max-w-[68ch]'>
        <article class='font-normal'>
          <header class='mb-10 flex flex-col gap-3'>
            <h1 class='font-mixed text-3xl leading-snug font-semibold text-pretty sm:text-4xl'>
              {props.post.frontmatter.title}
            </h1>
            <div class='flex flex-wrap items-center gap-x-3 gap-y-1 font-helvetica text-base font-normal text-emerald-900/85'>
              <Show when={props.post.frontmatter.date}>
                <time dateTime={props.post.frontmatter.date}>
                  {formatPostDate(props.post.frontmatter.date)}
                </time>
              </Show>
              <Show when={updatedDate()}>
                {(updated) => (
                  <span
                    class='inline-flex items-center gap-1.5'
                    title={`Updated ${updated().formatted}`}
                  >
                    <RotateCwClockIcon
                      stroke-width={1.5}
                      size={16}
                      aria-hidden='true'
                      class='shrink-0'
                    />
                    <span class='sr-only'>Updated </span>
                    <time dateTime={updated().raw}>{updated().formatted}</time>
                  </span>
                )}
              </Show>
              <span aria-hidden='true'>·</span>
              <span>{props.post.readingMinutes} min read</span>
              <Show when={props.post.frontmatter.draft}>
                <span class='rounded border border-dashed border-emerald-900/50 bg-white/50 px-1.5 py-0.5 text-xs font-medium tracking-wider text-emerald-900 uppercase'>
                  draft
                </span>
              </Show>
            </div>
            <Show
              when={
                props.post.frontmatter.tags &&
                props.post.frontmatter.tags.length > 0
              }
            >
              <ul class='flex flex-wrap gap-2 pt-1 font-helvetica text-sm font-medium tracking-normal'>
                <For each={props.post.frontmatter.tags}>
                  {(tag) => (
                    <li class='rounded-full border border-emerald-900/30 bg-white/75 px-2.5 py-0.5 text-emerald-900'>
                      #{tag}
                    </li>
                  )}
                </For>
              </ul>
            </Show>
          </header>

          <Show when={props.post.frontmatter.image}>
            {(src) => (
              <figure class='mb-10'>
                <img
                  src={src()}
                  alt={
                    props.post.frontmatter.imageAlt ??
                    props.post.frontmatter.title
                  }
                  class='block w-full'
                />
              </figure>
            )}
          </Show>

          {/* HTML is compiled from local Markdown files at build time via vite-markdown.ts */}
          <div
            class='prose max-w-none font-mixed'
            // oxlint-disable-next-line solid/no-innerhtml
            innerHTML={props.post.html}
          />

          <footer class='mt-20 border-t border-dashed border-emerald-900/30 pt-8'>
            <A
              href='/blogs'
              class='inline-flex items-center gap-2 font-helvetica text-xl font-normal'
            >
              <Undo2Icon stroke-width={1.5} size={22} aria-hidden='true' />
              Back to blogs
            </A>
          </footer>
        </article>
      </div>

      <Show when={props.post.toc.length > 1}>
        <aside
          aria-label='目次'
          class='fixed top-32 right-8 hidden max-h-[calc(100dvh-10rem)] w-56 overflow-y-auto font-normal xl:block'
        >
          <p class='mb-3 font-mixed text-xs font-medium tracking-widest text-emerald-900/85'>
            目次
          </p>
          <nav>
            <ul class='flex flex-col gap-1.5 text-sm leading-snug'>
              <For each={props.post.toc}>
                {(item) => (
                  <li class={item.level === 3 ? 'pl-3' : undefined}>
                    <a
                      href={`#${item.id}`}
                      class='block truncate font-mixed font-normal text-emerald-950/85 no-underline hover:text-emerald-950 hover:underline'
                    >
                      {item.text}
                    </a>
                  </li>
                )}
              </For>
            </ul>
          </nav>
        </aside>
      </Show>
    </main>
  );
}
