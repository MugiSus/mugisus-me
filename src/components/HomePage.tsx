import { A } from '@solidjs/router';
import ExternalLink from './ExternalLink';
import PageLink from './PageLink';
import ProfileLinks from './ProfileLinks';

export default function HomePage() {
  return (
    <main class='flex min-h-dvh flex-col justify-between gap-12 p-page'>
      <div class='flex flex-col gap-1 text-4xl'>
        <h1>
          <A href='/'>mugisus</A>
        </h1>
        <p>
          <A href='/'>Masayuki Minato</A>
        </p>
        <p lang='ja' class='mt-0.5 text-3xl'>
          <A href='/'>湊 真之</A>
        </p>
      </div>

      <div class='flex flex-col gap-12 text-3xl'>
        <ul class='flex flex-col gap-2'>
          <li>
            <ExternalLink href='https://fontcluster.mugisus.me'>
              FontCluster
            </ExternalLink>
          </li>
          <li>
            <ExternalLink href='https://fontsnap.mugisus.me'>
              Fontsnap (ShuffleSnap x Google Fonts)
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
            <ExternalLink href='https://mk.mugisus.me'>
              metrokeyboard
            </ExternalLink>
          </li>
          <li>
            <ExternalLink href='https://sundial.mugisus.me'>
              Sundial
            </ExternalLink>
          </li>
        </ul>
        <nav class='flex flex-col gap-2'>
          <PageLink href='/about'>about</PageLink>
          <PageLink href='/works'>works</PageLink>
          <PageLink href='/blogs'>blogs</PageLink>
        </nav>
        <ProfileLinks />
      </div>
    </main>
  );
}
