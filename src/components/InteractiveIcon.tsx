import { HeartIcon } from 'lucide-solid';
import {
  createSignal,
  createUniqueId,
  onCleanup,
  onMount,
  Show,
} from 'solid-js';

const STROKE_PX = 24;
const STROKES_FOR_HEART = 20;
const HEART_COUNT_KEY = 'oyagi-heart-count';

function readHeartCount() {
  try {
    const count = Number(localStorage.getItem(HEART_COUNT_KEY));
    return Number.isSafeInteger(count) && count > 0 ? count : 0;
  } catch {
    return 0;
  }
}

// Same expressions and blink timing as mugisus-neue's InteractiveIcon.
export default function InteractiveIcon() {
  const maskId = `oyagi-${createUniqueId()}`;
  const [head, setHead] = createSignal('head');
  const [skew, setSkew] = createSignal(0);
  const [stroke, setStroke] = createSignal<{ id: number; startX: number }>();
  const [keyDown, setKeyDown] = createSignal(false);
  const [hasPastHeart, setHasPastHeart] = createSignal(false);
  const [heartsThisVisit, setHeartsThisVisit] = createSignal(0);
  let strokes = 0;
  let extremeX = 0;
  let direction = 0;

  const lightHeart = () => {
    setHeartsThisVisit((count) => count + 1);
    try {
      localStorage.setItem(HEART_COUNT_KEY, String(readHeartCount() + 1));
    } catch {
      // The heart still lights up when browser storage is unavailable.
    }
  };

  const trackStroke = (x: number) => {
    const delta = x - extremeX;
    // Follow the furthest point until the finger reverses by a full stroke.
    if (delta * direction > 0) {
      extremeX = x;
    } else if (Math.abs(delta) >= STROKE_PX) {
      direction = Math.sign(delta);
      extremeX = x;
      strokes++;
      if (strokes === STROKES_FOR_HEART) {
        strokes = 0;
        lightHeart();
      }
    }
  };

  const endStroke = (event: PointerEvent) => {
    if (event.pointerId !== stroke()?.id) return;
    setStroke(undefined);
    setSkew(0);
  };

  onMount(() => {
    setHasPastHeart(readHeartCount() > 0);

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
      data-patting={stroke() || keyDown() ? '' : undefined}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0 || stroke()) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        extremeX = event.clientX;
        setStroke({ id: event.pointerId, startX: event.clientX });
      }}
      onPointerMove={(event) => {
        const active = stroke();
        if (!active || active.id !== event.pointerId) return;
        trackStroke(event.clientX);
        // Lean the whole drawing from its base, up to one degree either way.
        setSkew(Math.tanh((active.startX - event.clientX) / 64));
      }}
      onPointerUp={endStroke}
      onPointerCancel={endStroke}
      onLostPointerCapture={endStroke}
      onKeyDown={(event) => {
        if (event.key === ' ' || event.key === 'Enter') setKeyDown(true);
      }}
      onKeyUp={(event) => {
        if (event.key === ' ' || event.key === 'Enter') setKeyDown(false);
      }}
      onBlur={() => setKeyDown(false)}
      class='group relative grid aspect-square w-[300px] max-w-full cursor-pointer touch-pinch-zoom place-items-center text-inherit select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]'
    >
      <span class='absolute top-0 left-0 size-4 border-t border-l border-dashed' />
      <span class='absolute top-0 right-0 size-4 border-t border-r border-dashed' />
      <span class='absolute bottom-0 left-0 size-4 border-b border-l border-dashed' />
      <span class='absolute right-0 bottom-0 size-4 border-r border-b border-dashed' />
      {/* Remount just the icon on each completed set to replay the flicker. */}
      <span class='pointer-events-none absolute top-8 left-16 size-[10.6667%] motion-safe:animate-heart-float'>
        <Show when={heartsThisVisit() || hasPastHeart()} keyed>
          {/* Match the portrait's 4-unit line at 256/300 scale in Lucide's 24-unit viewBox. */}
          <HeartIcon
            aria-hidden='true'
            size='100%'
            strokeWidth={2.56}
            class={
              heartsThisVisit()
                ? 'motion-safe:animate-heart-flicker'
                : 'opacity-40'
            }
          />
        </Show>
      </span>
      <svg
        aria-hidden='true'
        viewBox='0 0 256 256'
        style={{ transform: `skewX(${skew()}deg)` }}
        class='pointer-events-none w-[85.333%] origin-bottom -translate-x-0.5 -translate-y-2 transition-transform duration-100 ease-out group-data-patting:duration-0'
      >
        {/* Mask the overlapping layers together, then tint the entire drawing. */}
        <mask id={maskId}>
          <use href='/oyagi.svg#body' />
          <g class='transition-transform duration-300 group-data-patting:translate-y-0.5'>
            <use
              href={`/oyagi.svg#${head()}`}
              class='group-data-patting:invisible'
            />
            <use
              href='/oyagi.svg#head-pleased'
              class='invisible group-data-patting:visible'
            />
          </g>
          <use
            href='/oyagi.svg#cap'
            class='translate-y-1 transition-transform duration-300 group-hover:translate-y-1.5 group-data-patting:translate-y-2.5'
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
