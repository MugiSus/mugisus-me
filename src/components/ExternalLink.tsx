import { ArrowUpRightIcon } from 'lucide-solid';

interface ExternalLinkProps {
  href: string;
  children: string;
  newTab?: boolean;
}

export default function ExternalLink(props: ExternalLinkProps) {
  const lastWordStart = () => props.children.lastIndexOf(' ') + 1;

  return (
    <a
      href={props.href}
      target={props.newTab ? '_blank' : undefined}
      rel={props.newTab ? 'noreferrer' : undefined}
    >
      {props.children.slice(0, lastWordStart())}
      <span class='whitespace-nowrap'>
        {props.children.slice(lastWordStart())}
        <ArrowUpRightIcon
          class='ml-1 inline-block align-[-0.2em]'
          stroke-width={1.5}
          size={32}
          aria-hidden='true'
        />
      </span>
    </a>
  );
}
