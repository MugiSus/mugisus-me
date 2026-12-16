import { createSignal, createUniqueId, onCleanup, onMount } from 'solid-js';

// Same expressions and blink timing as mugisus-neue's InteractiveIcon.
export default function InteractiveIcon() {
  const maskId = `oyagi-${createUniqueId()}`;
  const [head, setHead] = createSignal('head');
  const [skew, setSkew] = createSignal(0);
  let startX = 0;

  onMount(() => {
    let frame: number;
    const blink = (twice: boolean) => {
      setHead('head-closed');
      frame = window.setTimeout(() => {
        setHead('head-half');
        frame = window.setTimeout(() => {
          setHead('head');
          if (twice) frame = window.setTimeout(() => blink(false), 133);
        }, 66);
      }, 66);
    };

    const interval = window.setInterval(() => {
      const chance = Math.random();
      if (chance < 0.32) blink(chance < 0.08);
    }, 1000);

    onCleanup(() => {
      clearInterval(interval);
      clearTimeout(frame);
    });
  });

  return (
    <button
      type='button'
      aria-label='Pat her head'
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        startX = event.clientX;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (
          !event.isPrimary ||
          !event.currentTarget.hasPointerCapture(event.pointerId)
        ) {
          return;
        }
        // Lean the whole drawing from its base, up to one degree either way.
        setSkew(Math.tanh((startX - event.clientX) / 64));
      }}
      onLostPointerCapture={() => setSkew(0)}
      class='group relative grid aspect-square w-[300px] max-w-full cursor-pointer touch-pan-y touch-pinch-zoom place-items-center text-inherit select-none [-webkit-tap-highlight-color:transparent]'
    >
      <span class='absolute top-0 left-0 size-4 border-t border-l border-dashed' />
      <span class='absolute top-0 right-0 size-4 border-t border-r border-dashed' />
      <span class='absolute bottom-0 left-0 size-4 border-b border-l border-dashed' />
      <span class='absolute right-0 bottom-0 size-4 border-r border-b border-dashed' />
      <svg
        aria-hidden='true'
        viewBox='0 0 256 256'
        style={{ transform: `skewX(${skew()}deg)` }}
        class='pointer-events-none w-[85.333%] origin-bottom -translate-x-0.5 -translate-y-2 transition-transform duration-100 ease-out group-active:duration-0'
      >
        {/* Mask the overlapping layers together, then tint the entire drawing. */}
        <mask id={maskId}>
          <use href='/oyagi.svg#body' />
          <g class='transition-transform duration-300 group-active:translate-y-0.5'>
            <use href={`/oyagi.svg#${head()}`} class='group-active:invisible' />
            <use
              href='/oyagi.svg#head-pleased'
              class='invisible group-active:visible'
            />
          </g>
          <use
            href='/oyagi.svg#cap'
            class='translate-y-1 transition-transform duration-300 group-hover:translate-y-1.5 group-active:translate-y-2.5'
          />
        </mask>
        <rect
          width='256'
          height='256'
          fill='currentColor'
          mask={`url(#${maskId})`}
        />
      </svg>
    </button>
  );
}
