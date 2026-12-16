import { A } from '@solidjs/router';
import { ArrowRightIcon } from 'lucide-solid';
import { For } from 'solid-js';
import ExternalLink from './ExternalLink';

const profiles = [
  { name: 'GitHub', href: 'https://github.com/mugisus' },
  { name: 'X', href: 'https://twitter.com/mugisus' },
  { name: 'Instagram', href: 'https://www.instagram.com/mugisus_/' },
];

export default function HomePage() {
  return (
    <main>
      <div class='fixed top-0 left-0 flex flex-col gap-0.5 p-12 text-4xl'>
        <h1>
          <A href='/'>mugisus</A>
        </h1>
        <p>
          <A href='/'>masayuki minato</A>
        </p>
      </div>

      <div class='fixed bottom-0 left-0 flex flex-col gap-12 p-12 text-3xl'>
        <ul class='flex flex-col gap-2'>
          <li>
            <ExternalLink href='https://fontcluster.mugisus.me'>
              FontCluster
            </ExternalLink>
          </li>
          <li>
            <ExternalLink href='https://archaeology.mugisus.me'>
              archaeology.dep
            </ExternalLink>
          </li>
          <li>
            <ExternalLink href='https://wakita.sfc.keio.ac.jp/'>
              Akira Wakita Lab. Website
            </ExternalLink>
          </li>
          <li>
            <ExternalLink href='https://signsystemme.vercel.app/'>
              Sign System Me
            </ExternalLink>
          </li>
          <li>
            <ExternalLink href='https://sundial.mugisus.me'>
              Sundial
            </ExternalLink>
          </li>
        </ul>
        <A href='/works' class='flex w-fit items-center gap-1'>
          works
          <ArrowRightIcon stroke-width={1.5} size={32} />
        </A>
        <ul class='-m-2 flex gap-2'>
          <For each={profiles}>
            {(profile) => (
              <li>
                <a
                  href={profile.href}
                  aria-label={profile.name}
                  title={profile.name}
                  class='grid size-12 place-items-center hover:text-emerald-950'
                >
                  <svg aria-hidden='true' class='size-8 fill-current'>
                    <use href={`/social.svg#${profile.name}`} />
                  </svg>
                </a>
              </li>
            )}
          </For>
        </ul>
      </div>
    </main>
  );
}
