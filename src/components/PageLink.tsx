import { A } from '@solidjs/router';
import { ArrowRightIcon } from 'lucide-solid';

interface PageLinkProps {
  href: string;
  children: string;
}

export default function PageLink(props: PageLinkProps) {
  return (
    <A href={props.href} class='flex w-fit items-center gap-1'>
      {props.children}
      <ArrowRightIcon stroke-width={1.5} size={32} aria-hidden='true' />
    </A>
  );
}
