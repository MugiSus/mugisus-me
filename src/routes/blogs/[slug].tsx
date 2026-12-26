import { A, useParams } from '@solidjs/router';
import { Undo2Icon } from 'lucide-solid';
import { Show } from 'solid-js';
import BlogPostPage from '~/components/BlogPostPage';
import { getPostBySlug } from '~/lib/blogs';

export default function BlogPostRoute() {
  const params = useParams();
  const post = () => getPostBySlug(params.slug ?? '');

  return (
    <Show
      when={post()}
      fallback={
        <main class='flex min-h-dvh flex-col items-start justify-between gap-8 p-page text-3xl'>
          <A href='/blogs' class='flex items-start gap-2'>
            <Undo2Icon stroke-width={1.5} size={32} aria-hidden='true' />
            Back
          </A>
          <div class='flex flex-col gap-2'>
            <h1 class='text-4xl'>404</h1>
            <p class='text-xl'>Post not found.</p>
          </div>
          <div />
        </main>
      }
    >
      {(found) => <BlogPostPage post={found()} />}
    </Show>
  );
}
