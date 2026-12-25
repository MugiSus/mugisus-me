import { A } from '@solidjs/router';
import { Undo2Icon } from 'lucide-solid';
import PageLink from './PageLink';
import ProfileLinks from './ProfileLinks';

export default function AboutPage() {
  return (
    <main class='flex min-h-dvh flex-col items-start justify-between gap-8 p-page text-3xl sm:gap-12'>
      <A href='/' end class='flex items-start gap-2'>
        <Undo2Icon stroke-width={1.5} size={32} aria-hidden='true' />
        Back
      </A>

      <div class='flex flex-col gap-8 sm:gap-12'>
        <header class='flex flex-col gap-1'>
          <h1 class='text-4xl'>about mugisus</h1>
          <p>Masayuki Minato</p>
          <p lang='ja' class='text-2xl'>
            湊 真之
          </p>
        </header>
        <div class='flex max-w-[40ch] flex-col gap-6 text-xl leading-snug text-pretty sm:text-2xl'>
          <p lang='ja' class='text-xl leading-relaxed'>
            <time class='font-helvetica text-[22px] font-light'>2003</time>
            年生まれ。タフでクールなフロントエンドを信条に日日バイブコードで研鑽を積み、フォントとユーザーインターフェースとメディアアートの研究をします。慶應義塾大学大学院（政策・メディア研究科）脇田玲研究会所属。
          </p>
          <p>
            Born in 2003. A firm believer in tough, cool front ends. Vibe codes
            every day to stay sharp. Studies fonts, user interfaces, and media
            art. Akira Wakita Lab, Graduate School of Media and Governance, Keio
            University.
          </p>
        </div>
        <PageLink href='/works'>works</PageLink>
        <ProfileLinks />
      </div>
    </main>
  );
}
