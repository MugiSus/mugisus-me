import { A } from '@solidjs/router';
import { Undo2Icon } from 'lucide-solid';
import { For } from 'solid-js';
import type { WorkSummary } from '~/lib/works';
import ExternalLink from './ExternalLink';
import InteractiveIcon from './InteractiveIcon';

interface WorksPageProps {
  works: WorkSummary[];
}

export default function WorksPage(props: WorksPageProps) {
  return (
    <main class='overflow-clip'>
      <A
        href='/'
        class='fixed top-0 left-0 z-10 m-page flex items-start gap-2 text-3xl'
      >
        <Undo2Icon stroke-width={1.5} size={32} />
        Back
      </A>
      <ul class='flex w-max max-w-full flex-col gap-12 px-page pt-[max(9rem,50svh-150px)] pb-[50svh] text-3xl md:gap-16'>
        <li class='pb-8'>
          <InteractiveIcon />
        </li>
        <For each={props.works}>
          {(work) => (
            <li class='flex flex-col items-baseline md:flex-row'>
              {work.href ? (
                <ExternalLink href={work.href} newTab>
                  {work.title}
                </ExternalLink>
              ) : (
                <p>{work.title}</p>
              )}
              <time class='shrink-0 text-lg font-medium'>
                {work.date.replaceAll('-', '.')}
              </time>
            </li>
          )}
        </For>
      </ul>
    </main>
  );
}
