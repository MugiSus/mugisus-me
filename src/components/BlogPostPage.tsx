import { A } from '@solidjs/router';
import { Undo2Icon } from 'lucide-solid';
import { For, Show } from 'solid-js';
import { formatPostDate, type BlogPost } from '~/lib/blogs';

interface BlogPostPageProps {
  post: BlogPost;
}

export default function BlogPostPage(props: BlogPostPageProps) {
  const handleProseClick = (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const button = target.closest<HTMLButtonElement>('[data-copy-code]');
    if (!button) return;

    const codeText =
      button.closest('.code-block')?.querySelector('pre code')?.textContent ??
      '';
    if (!codeText) return;

    void navigator.clipboard.writeText(codeText).then(() => {
      button.dataset.copied = 'true';
      button.textContent = 'copied';
      window.setTimeout(() => {
        delete button.dataset.copied;
        button.textContent = 'copy';
      }, 1600);
    });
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
        <article>
          <header class='mb-12 flex flex-col gap-3'>
            <h1 class='font-mixed text-3xl leading-snug font-medium text-pretty sm:text-4xl'>
              {props.post.frontmatter.title}
            </h1>
            <div class='flex flex-wrap items-center gap-x-3 gap-y-1 font-helvetica text-base font-normal opacity-75'>
              <Show when={props.post.frontmatter.date}>
                <time dateTime={props.post.frontmatter.date}>
                  {formatPostDate(props.post.frontmatter.date)}
                </time>
              </Show>
              <span aria-hidden='true'>·</span>
              <span>{props.post.readingMinutes} min read</span>
              <Show when={props.post.frontmatter.draft}>
                <span class='rounded border border-dashed border-emerald-900/40 px-1.5 py-0.5 text-xs tracking-wider uppercase'>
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
              <ul class='flex flex-wrap gap-2 pt-1 font-helvetica text-sm'>
                <For each={props.post.frontmatter.tags}>
                  {(tag) => (
                    <li class='rounded-full border border-emerald-900/20 bg-white/50 px-2.5 py-0.5 text-emerald-900/80'>
                      #{tag}
                    </li>
                  )}
                </For>
              </ul>
            </Show>
          </header>

          {/* HTML is compiled from local Markdown files at build time via vite-markdown.ts */}
          <div
            class='prose'
            onClick={handleProseClick}
            // oxlint-disable-next-line solid/no-innerhtml
            innerHTML={props.post.html}
          />

          <footer class='mt-20 border-t border-dashed border-emerald-900/25 pt-8'>
            <A
              href='/blogs'
              class='inline-flex items-center gap-2 font-helvetica text-xl'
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
          class='fixed top-32 right-8 hidden max-h-[calc(100dvh-10rem)] w-56 overflow-y-auto xl:block'
        >
          <p class='mb-3 font-mixed text-xs tracking-widest opacity-70'>目次</p>
          <nav>
            <ul class='flex flex-col gap-1.5 text-sm leading-snug'>
              <For each={props.post.toc}>
                {(item) => (
                  <li class={item.level === 3 ? 'pl-3' : undefined}>
                    <a
                      href={`#${item.id}`}
                      class='block truncate font-mixed font-normal no-underline hover:underline'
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
