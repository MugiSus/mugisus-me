import { For } from 'solid-js';

const profiles = [
  { name: 'GitHub', href: 'https://github.com/mugisus' },
  { name: 'X', href: 'https://twitter.com/mugisus' },
  { name: 'Instagram', href: 'https://www.instagram.com/mugisus_/' },
];

export default function ProfileLinks() {
  return (
    <ul class='-m-2 flex gap-0 sm:gap-2'>
      <For each={profiles}>
        {(profile) => (
          <li>
            <a
              href={profile.href}
              aria-label={profile.name}
              title={profile.name}
              class='grid size-12 place-items-center hover:text-emerald-950'
            >
              <svg aria-hidden='true' class='size-6 fill-current sm:size-8'>
                <use href={`/social.svg#${profile.name}`} />
              </svg>
            </a>
          </li>
        )}
      </For>
    </ul>
  );
}
