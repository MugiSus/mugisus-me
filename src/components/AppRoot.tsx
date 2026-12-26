import { useLocation } from '@solidjs/router';
import { createEffect, Suspense, type ParentProps } from 'solid-js';
import GradientBackground from '~/components/GradientBackground';
import { getPageMeta } from '~/lib/meta';

export default function AppRoot(props: ParentProps) {
  const location = useLocation();

  createEffect(() => {
    document.title = getPageMeta(location.pathname).title;
  });

  return (
    <>
      <GradientBackground />
      <Suspense>{props.children}</Suspense>
      {/* <footer class='fixed inset-y-0 right-0 -z-50 w-4 bg-[#82A52C] py-0.5 pr-2 text-right text-xs font-semibold' /> */}
    </>
  );
}
