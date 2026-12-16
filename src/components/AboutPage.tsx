import { A } from '@solidjs/router';
import { Undo2Icon } from 'lucide-solid';
import PageLink from './PageLink';
import ProfileLinks from './ProfileLinks';

export default function AboutPage() {
  return (
    <main class='flex min-h-dvh flex-col items-start justify-between gap-8 p-6 text-3xl sm:gap-12 sm:p-12'>
      <A href='/' end class='flex items-start gap-2'>
        <Undo2Icon stroke-width={1.5} size={32} aria-hidden='true' />
        Back
      </A>

      <div class='flex flex-col gap-8 sm:gap-12'>
        <header class='flex flex-col gap-1'>
          <h1 class='text-4xl'>about mugisus</h1>
          <p>masayuki minato</p>
          <p lang='ja' class='text-2xl'>
            湊 真之
          </p>
        </header>
        <p class='max-w-[40ch] text-xl leading-snug text-pretty sm:text-2xl'>
          I design and build websites. I’ve also made games with Scratch and
          designed T-shirts and pamphlets for Mitou Jr.
        </p>
        <PageLink href='/works'>works</PageLink>
        <ProfileLinks />
      </div>
    </main>
  );
}
