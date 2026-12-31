import { createSignal, onCleanup, onMount } from 'solid-js';
import blurShader from './blur.frag?raw';
import fragmentShader from './fragment.frag?raw';
import vertexShader from './vertex.vert?raw';

const COLORS = [0xffffff, 0xfed766, 0x00c4d8];
const BLUR_PX = 16;
const NOISE_SCALE_PX = 2400;
const SCROLL_90_PERCENT_MS = 200;
const BACKGROUND_SCROLL_FACTOR = 0.5;
const GLASS_SCROLL_FACTOR = 0.25;
// Sampling moves opposite the visible motion. WebGL's positive Y points up.
const BACKGROUND_DRIFT = [0.005, -0.001] as const;
const GLASS_DRIFT = [0.001, -0.005] as const;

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
  let xPower = 0;
  let yPower = 0;
  for (let i = 0; i < count; i++) {
    const z = (2 * (i + 0.5)) / count - 1;
    const angle = rotation + i * goldenAngle;
    const frequency = 6 + random() * 12;
    const radius = Math.sqrt(1 - z * z) * frequency;
    spectrum[i * 4] = radius * Math.cos(angle);
    spectrum[i * 4 + 1] = radius * Math.sin(angle);
    spectrum[i * 4 + 2] = z * frequency;
    spectrum[i * 4 + 3] = random() * 2 * Math.PI;
    xPower += spectrum[i * 4] ** 2;
    yPower += spectrum[i * 4 + 1] ** 2;
  }

  // A finite set of waves can favor one axis. Match their RMS slopes once.
  const yScale = Math.sqrt(xPower / yPower);
  for (let i = 1; i < spectrum.length; i += 4) {
    spectrum[i] *= yScale;
  }
  return spectrum;
}

function createProgram(gl: WebGL2RenderingContext, fragmentSource: string) {
  const program = gl.createProgram();
  if (!program) return;

  const stages = [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentSource],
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

function createTarget(gl: WebGL2RenderingContext) {
  const texture = gl.createTexture();
  if (!texture) return;
  const framebuffer = gl.createFramebuffer();
  if (!framebuffer) {
    gl.deleteTexture(texture);
    return;
  }
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, 0);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 0);
  gl.bindTexture(gl.TEXTURE_2D, null);
  return {
    texture,
    framebuffer,
    resize(width: number, height: number) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA8,
        width,
        height,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        texture,
        0,
      );
      const complete =
        gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return complete;
    },
    dispose() {
      gl.deleteFramebuffer(framebuffer);
      gl.deleteTexture(texture);
    },
  };
}

function animate(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
  const program = createProgram(gl, fragmentShader);
  if (!program) return;
  const blur = createProgram(gl, blurShader);
  const step = blur && gl.getUniformLocation(blur, 'uStep');
  const backdrop = step && createTarget(gl);
  const scratch = backdrop && createTarget(gl);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.activeTexture(gl.TEXTURE0);
  if (blur) {
    gl.useProgram(blur);
    gl.uniform1i(gl.getUniformLocation(blur, 'uSource'), 0);
  }
  gl.useProgram(program);
  gl.uniform1i(gl.getUniformLocation(program, 'uBackdrop'), 0);

  const resolution = gl.getUniformLocation(program, 'uResolution');
  const noiseSize = gl.getUniformLocation(program, 'uNoiseSize');
  const noiseOrigin = gl.getUniformLocation(program, 'uNoiseOrigin');
  const renderBackdrop = gl.getUniformLocation(program, 'uRenderBackdrop');
  const useBackdrop = gl.getUniformLocation(program, 'uUseBackdrop');
  gl.uniform1f(gl.getUniformLocation(program, 'uBlurPx'), BLUR_PX);
  const pixelRatio = gl.getUniformLocation(program, 'uPixelRatio');
  const spectrum = createSpectrum();
  const glassRotation = gl.getUniformLocation(program, 'uGlassRotation[0]');
  const rotations = new Float32Array(spectrum.length / 2);
  gl.uniform4fv(gl.getUniformLocation(program, 'uSpectrum[0]'), spectrum);
  gl.uniform3fv(
    gl.getUniformLocation(program, 'uColors[0]'),
    COLORS.flatMap((hex) => [
      ((hex >> 16) & 0xff) / 255,
      ((hex >> 8) & 0xff) / 255,
      (hex & 0xff) / 255,
    ]),
  );

  let seconds = 0;
  let backgroundScroll = window.scrollY;
  let noisePerCssPx = 0;
  let lastTime = performance.now();
  let frameId: number;
  let blurWidth = 0;
  let blurHeight = 0;
  let blurReady = false;

  const draw = () => {
    if (!blurWidth || !blurHeight) return;
    const scrollY = backgroundScroll * noisePerCssPx;
    const backgroundY =
      BACKGROUND_DRIFT[1] * seconds - BACKGROUND_SCROLL_FACTOR * scrollY;
    const glassY = GLASS_DRIFT[1] * seconds - GLASS_SCROLL_FACTOR * scrollY;
    gl.uniform3f(
      noiseOrigin,
      BACKGROUND_DRIFT[0] * seconds,
      backgroundY,
      seconds * 0.002 + backgroundScroll / 6400,
    );

    // Rotate each wave once per frame so both layers share the per-pixel sin/cos.
    const dx = (GLASS_DRIFT[0] - BACKGROUND_DRIFT[0]) * seconds;
    const dy = glassY - backgroundY;
    for (let i = 0; i < spectrum.length; i += 4) {
      const phase = spectrum[i] * dx + spectrum[i + 1] * dy;
      rotations[i / 2] = Math.cos(phase);
      rotations[i / 2 + 1] = Math.sin(phase);
    }
    gl.uniform2fv(glassRotation, rotations);

    if (blur && step && backdrop && scratch && blurReady) {
      // Only the backdrop seen through the glass needs a filtered copy.
      gl.viewport(0, 0, blurWidth, blurHeight);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, backdrop.framebuffer);
      gl.clear(gl.COLOR_BUFFER_BIT);
      // Keep uBackdrop complete and separate from the active render target.
      gl.bindTexture(gl.TEXTURE_2D, scratch.texture);
      gl.uniform1i(renderBackdrop, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.useProgram(blur);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, scratch.framebuffer);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindTexture(gl.TEXTURE_2D, backdrop.texture);
      gl.uniform2f(step, 1 / blurWidth, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, backdrop.framebuffer);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindTexture(gl.TEXTURE_2D, scratch.texture);
      gl.uniform2f(step, 0, 1 / blurHeight);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.useProgram(program);
      gl.uniform1i(renderBackdrop, 0);
    }

    // Evaluate the sharp background and the glass outline at native resolution.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(
      gl.TEXTURE_2D,
      blurReady && backdrop ? backdrop.texture : null,
    );
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;

    const dpr = window.devicePixelRatio;
    const nextWidth = Math.round(width * dpr);
    const nextHeight = Math.round(height * dpr);
    if (canvas.width !== nextWidth) canvas.width = nextWidth;
    if (canvas.height !== nextHeight) canvas.height = nextHeight;
    // The Gaussian kernel spans two texels per sigma, independent of DPR.
    const nextBlurWidth = Math.ceil((2 * width) / BLUR_PX);
    const nextBlurHeight = Math.ceil((2 * height) / BLUR_PX);
    if (
      !blurReady ||
      nextBlurWidth !== blurWidth ||
      nextBlurHeight !== blurHeight
    ) {
      blurWidth = nextBlurWidth;
      blurHeight = nextBlurHeight;
      blurReady = !!(
        backdrop?.resize(blurWidth, blurHeight) &&
        scratch?.resize(blurWidth, blurHeight)
      );
      gl.uniform1i(useBackdrop, blurReady ? 1 : 0);
    }
    gl.uniform1f(pixelRatio, dpr);
    gl.uniform2f(resolution, canvas.width, canvas.height);
    noisePerCssPx = dpr / NOISE_SCALE_PX;
    gl.uniform2f(
      noiseSize,
      canvas.width / NOISE_SCALE_PX,
      canvas.height / NOISE_SCALE_PX,
    );
    draw();
  };

  const render = (now: number) => {
    // Keep every frame and avoid a time jump when a hidden tab resumes.
    const elapsed = Math.max(0, now - lastTime);
    seconds += Math.min(elapsed, 100) / 1000;
    lastTime = now;
    // Ease only the shader input, with the same response at any refresh rate.
    const distance = window.scrollY - backgroundScroll;
    const follow = 1 - 0.1 ** (elapsed / SCROLL_90_PERCENT_MS);
    backgroundScroll += Math.abs(distance) < 0.1 ? distance : distance * follow;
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
    gl.bindVertexArray(null);
    gl.deleteVertexArray(vao);
    backdrop?.dispose();
    scratch?.dispose();
    if (blur) gl.deleteProgram(blur);
    gl.deleteProgram(program);
  };
}

interface GradientBackgroundProps {
  muted?: boolean;
}

export default function GradientBackground(props: GradientBackgroundProps) {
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
    <div class='fixed top-0 left-0 -z-50 h-lvh w-lvw bg-[#e6e6ea]'>
      <canvas
        ref={(el) => (canvas = el)}
        class='pointer-events-none size-full transition-opacity duration-2500 ease-in-out'
        classList={{
          'opacity-0': !isReady(),
          'opacity-100': isReady(),
        }}
      />
      <div
        aria-hidden='true'
        class='pointer-events-none absolute inset-0 bg-white/80 transition-opacity duration-200 ease-out'
        classList={{
          'opacity-100': Boolean(props.muted),
          'opacity-0': !props.muted,
        }}
      />
    </div>
  );
}
