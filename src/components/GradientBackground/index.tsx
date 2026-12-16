import { createSignal, onCleanup, onMount } from 'solid-js';
import fragmentShader from './fragment.frag?raw';
import vertexShader from './vertex.vert?raw';

const COLORS = [0xfed766, 0x00c4d8, 0xe6e6ea, 0xf4f4f8];

// Seed the spectrum once so scrolling back samples the same 3D field.
function createSpectrum() {
  let seed = 0x9e3779b9;
  const random = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 0x100000000;
  };

  // Sample the whole sphere so the field has no preferred grid directions.
  const count = 20;
  const spectrum = new Float32Array(count * 4);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const rotation = random() * 2 * Math.PI;
  for (let i = 0; i < count; i++) {
    const z = (2 * (i + 0.5)) / count - 1;
    const angle = rotation + i * goldenAngle;
    const frequency = 6 + random() * 12;
    const radius = Math.sqrt(1 - z * z) * frequency;
    spectrum[i * 4] = radius * Math.cos(angle);
    spectrum[i * 4 + 1] = radius * Math.sin(angle);
    spectrum[i * 4 + 2] = z * frequency;
    spectrum[i * 4 + 3] = random() * 2 * Math.PI;
  }
  return spectrum;
}

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  if (!program) return;

  const stages = [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const;

  for (const [type, source] of stages) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }

  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return;
  }
  return program;
}

function animate(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
  const program = createProgram(gl);
  if (!program) return;
  gl.useProgram(program);

  const resolution = gl.getUniformLocation(program, 'uResolution');
  const time = gl.getUniformLocation(program, 'uTime');
  const scroll = gl.getUniformLocation(program, 'uScroll');
  gl.uniform4fv(
    gl.getUniformLocation(program, 'uSpectrum[0]'),
    createSpectrum(),
  );
  gl.uniform3fv(
    gl.getUniformLocation(program, 'uColors[0]'),
    COLORS.flatMap((hex) => [
      ((hex >> 16) & 0xff) / 255,
      ((hex >> 8) & 0xff) / 255,
      (hex & 0xff) / 255,
    ]),
  );

  let seconds = 0;
  let lastTime = performance.now();
  let frameId: number;

  const draw = () => {
    gl.uniform1f(time, seconds);
    gl.uniform1f(scroll, window.scrollY);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;

    const dpr = window.devicePixelRatio;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(resolution, canvas.width, canvas.height);
    draw();
  };

  const render = (now: number) => {
    // Keep every frame and avoid a time jump when a hidden tab resumes.
    seconds += Math.min(now - lastTime, 100) / 1000;
    lastTime = now;
    draw();
    frameId = requestAnimationFrame(render);
  };

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  frameId = requestAnimationFrame(render);

  return () => {
    cancelAnimationFrame(frameId);
    observer.disconnect();
    gl.useProgram(null);
    gl.deleteProgram(program);
  };
}

export default function GradientBackground() {
  const [isReady, setIsReady] = createSignal(false);
  let canvas!: HTMLCanvasElement;

  onMount(() => {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
    });
    if (!gl) return;

    let stop: (() => void) | undefined;
    const start = () => {
      stop = animate(canvas, gl);
      setIsReady(!!stop);
    };
    const handleLoss = (event: Event) => {
      event.preventDefault();
      stop?.();
      stop = undefined;
      setIsReady(false);
    };
    canvas.addEventListener('webglcontextlost', handleLoss);
    canvas.addEventListener('webglcontextrestored', start);
    start();

    onCleanup(() => {
      stop?.();
      canvas.removeEventListener('webglcontextlost', handleLoss);
      canvas.removeEventListener('webglcontextrestored', start);
    });
  });

  return (
    <div class='fixed top-0 left-0 -z-50 h-lvh w-lvw bg-[#82A52C]'>
      <canvas
        ref={(el) => (canvas = el)}
        class='pointer-events-none size-full transition-opacity duration-5000 ease-in-out'
        classList={{
          'opacity-0': !isReady(),
          'opacity-100': isReady(),
        }}
      />
    </div>
  );
}
