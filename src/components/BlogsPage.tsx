import { A } from '@solidjs/router';
import { Undo2Icon } from 'lucide-solid';
import { For, Show } from 'solid-js';
import { formatPostDate, type BlogPost } from '~/lib/blogs';
import InteractiveIcon from './InteractiveIcon';

interface BlogsPageProps {
  posts: BlogPost[];
}

export default function BlogsPage(props: BlogsPageProps) {
  return (
    <main class='overflow-clip'>
      <A
        href='/'
        class='fixed top-0 left-0 z-10 m-page flex items-start gap-2 text-3xl'
      >
        <Undo2Icon stroke-width={1.5} size={32} aria-hidden='true' />
        Back
      </A>
      <ul class='flex w-max max-w-full flex-col gap-12 px-page pt-[max(9rem,50svh-150px)] pb-[50svh] text-3xl md:gap-16'>
        <li class='pb-8'>
          <InteractiveIcon />
        </li>
        <For each={props.posts}>
          {(post) => (
            <li class='flex flex-col items-baseline gap-x-4 gap-y-1 md:flex-row'>
              <A
                href={`/blogs/${post.slug}`}
                class='min-w-0 font-mixed text-2xl leading-snug font-normal text-pretty md:text-3xl'
              >
                {post.frontmatter.title}
              </A>
              <div class='flex shrink-0 items-center gap-2 font-helvetica text-lg font-medium'>
                <Show when={post.frontmatter.date}>
                  <time dateTime={post.frontmatter.date}>
                    {formatPostDate(post.frontmatter.date)}
                  </time>
                </Show>
                <Show when={post.frontmatter.draft}>
                  <span class='rounded border border-dashed border-emerald-900/50 px-1.5 py-0.5 text-xs font-medium tracking-wider uppercase'>
                    draft
                  </span>
                </Show>
              </div>
            </li>
          )}
        </For>
      </ul>
    </main>
  );
}
