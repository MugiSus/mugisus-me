/// <reference types="@solidjs/start/env" />

declare module '*.frag?raw' {
  const content: string;
  export default content;
}

declare module '*.vert?raw' {
  const content: string;
  export default content;
}

declare module '*.yaml?raw' {
  const content: string;
  export default content;
}

declare module '*.svg?component-solid' {
  import type { Component, ComponentProps } from 'solid-js';

  const content: Component<ComponentProps<'svg'>>;
  export default content;
}

declare module '*.md' {
  import type { CompiledMarkdownPost } from './vite-markdown';

  const post: CompiledMarkdownPost;
  export default post;
}
