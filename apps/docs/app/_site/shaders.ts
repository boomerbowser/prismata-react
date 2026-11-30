'use client';

/* The site's WebGL 2 layer: Prismata's own four shaders, played in response to
 * something the reader did.
 *
 * Prismata's rule is that nothing moves at rest and a shader paints only while
 * a motion is in flight (core/docs/motion.md, "The shader layer is an
 * enhancement, never a requirement"). So there is no ambient background here.
 * Each call attaches a transparent canvas to an element, plays the shader for
 * one motion recipe's duration with `u_progress` driven by that recipe's
 * fitted spring, and removes the canvas. With WebGL 2 missing, reduced motion,
 * reduced transparency or forced colours, `play` does nothing and the page is
 * exactly what the stylesheet drew.
 *
 * The GLSL is @prismata/core's, unmodified (inlined by scripts/build-assets.mjs);
 * this file implements the uniform contract in core's shader manifest. */
import motionRecipes from '@prismata/core/motion-recipes';
import { SHADER_FILES } from '../../lib/shaders.generated';

const motion = (motionRecipes as unknown as { recipes: { id: string; duration: number; spring?: { stiffness: number; damping: number; mass: number } }[] }).recipes;
const common = SHADER_FILES['_common.glsl']!;
const manifest = JSON.parse(SHADER_FILES['manifest.json']!) as { shaders: { id: string; blend: string }[] };

export type ShaderId = 'resin-refraction' | 'resin-caustics' | 'frost-displacement' | 'mirage-flow';

const SOURCES: Record<ShaderId, string> = {
  'resin-refraction': SHADER_FILES['resin-refraction.frag']!,
  'resin-caustics': SHADER_FILES['resin-caustics.frag']!,
  'frost-displacement': SHADER_FILES['frost-displacement.frag']!,
  'mirage-flow': SHADER_FILES['mirage-flow.frag']!,
};
const BLEND: Record<string, string> = Object.fromEntries(manifest.shaders.map((s) => [s.id, s.blend]));

const VERTEX = `#version 300 es
in vec2 a_position;
void main(){ gl_Position = vec4(a_position, 0.0, 1.0); }`;

/* Answered without creating a context. A context costs the main thread
   several milliseconds and wakes the GPU, and a page that never plays a shader
   should never pay that; a context that then fails to start is recorded by
   `start` below. */
const supported = () => typeof window !== 'undefined' && 'WebGL2RenderingContext' in window && runtime !== null;

const prefers = (q: string) => { try { return matchMedia(q).matches; } catch { return false; } };

export interface PlayOptions {
  /** Motion recipe whose duration and spring drive the shader. */
  recipe: string;
  /** Normalised origin of the disturbance, 0..1 from the top left. */
  contact?: [number, number];
  pressure?: number;
  /** From the environment: divides every duration. */
  motionSpeed?: number;
  reduceMotion?: boolean;
  /** 0 when the product asked for opaque effects or the viewer reduced transparency. */
  intensity?: number;
}

export function permitted(o: Pick<PlayOptions, 'reduceMotion' | 'intensity'> = {}) {
  return supported() && !o.reduceMotion && (o.intensity ?? 1) > 0
    && !prefers('(prefers-reduced-motion: reduce)')
    && !prefers('(prefers-reduced-transparency: reduce)')
    && !prefers('(forced-colors: active)')
    && !document.hidden;
}

/* Damped spring from rest to 1, with the recipe's fitted constants. */
function springAt(t: number, k: number, c: number, m: number) {
  const w0 = Math.sqrt(k / m), zeta = c / (2 * Math.sqrt(k * m));
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + (zeta * w0 / wd) * Math.sin(wd * t));
  }
  return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
}

function tintOf(el: Element): [number, number, number] {
  const v = getComputedStyle(el).getPropertyValue('--pr-companion').trim();
  const hex = /^#([0-9a-f]{6})/i.exec(v);
  const rgb = hex ? [0, 2, 4].map((i) => parseInt(hex[1]!.slice(i, i + 2), 16)) : [239, 72, 198];
  return rgb.map((c) => Math.pow(c / 255, 2.2)) as [number, number, number];
}

/* One context for the page, and each program built once.
 *
 * A context per press cannot keep a program, so every press compiled and
 * linked again, and asked for the link status inside the input handler. That
 * question makes the page wait for the GPU process: 296 ms on the first press
 * on an M2 Pro (30 November 2026), during which nothing on the page could
 * respond. So the programs are built ahead of the press, their completion is
 * polled rather than waited for, and a press that arrives before a program is
 * ready plays nothing, which is the layer's contract.
 *
 * The context's own canvas is never in the page. A frame is drawn into its
 * bottom-left corner and copied to the surface's 2D canvas in the same task,
 * so one context serves any number of surfaces. The composited result matches
 * a WebGL canvas placed on the surface to within one level per channel. */
interface Built {
  program: WebGLProgram;
  state: 'pending' | 'ready' | 'failed';
  loc: Record<'time' | 'res' | 'progress' | 'pressure' | 'contact' | 'tint' | 'intensity' | 'radius', WebGLUniformLocation | null>;
}
interface Runtime {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  /* KHR_parallel_shader_compile: whether a program has finished, without waiting. */
  completion: number | null;
  programs: Map<ShaderId, Built>;
}

/* undefined: not started. null: this browser cannot give a context. */
let runtime: Runtime | null | undefined;
const stops = new Set<() => void>();
const active = new WeakMap<HTMLElement, () => void>();

/* After the page has loaded, and then when the main thread is free: starting a
   context takes it for 10 to 20 ms, which must not come out of hydration. */
const whenIdle = (fn: () => void) => {
  const idle = () => {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(fn, { timeout: 1500 });
    else setTimeout(fn, 200);
  };
  if (document.readyState === 'complete') idle();
  else addEventListener('load', idle, { once: true });
};

function start(): Runtime | null {
  if (runtime !== undefined) return runtime;
  runtime = null;
  if (typeof window === 'undefined' || !('WebGL2RenderingContext' in window)) return null;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false });
    if (!gl) return null;
    /* The browser may take a context back at any time. Whatever is playing
       stops, and the next call starts again from nothing. */
    canvas.addEventListener('webglcontextlost', () => {
      for (const stop of [...stops]) stop();
      runtime = undefined;
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    /* No GL blending. The corner is cleared every frame, so blending would only
       multiply the shader's alpha by itself (0.38 becomes 0.14) before the page
       composites the canvas with the manifest's CSS blend mode, which is the one
       blend the contract specifies. */
    const ext = gl.getExtension('KHR_parallel_shader_compile') as { COMPLETION_STATUS_KHR: number } | null;
    runtime = { canvas, gl, completion: ext ? ext.COMPLETION_STATUS_KHR : null, programs: new Map() };
  } catch { runtime = null; }
  return runtime;
}

function build(rt: Runtime, id: ShaderId): Built {
  const known = rt.programs.get(id);
  if (known) return known;
  const { gl } = rt;
  const body = SOURCES[id];
  const version = body.match(/^\s*#version[^\n]*\n/);
  const fragment = version ? version[0] + common + body.slice(version[0].length) : common + body;
  const program = gl.createProgram()!;
  const shaders = ([[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const).map(([type, source]) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    return shader;
  });
  /* One vertex layout for every program, set once in `start`. */
  gl.bindAttribLocation(program, 0, 'a_position');
  gl.linkProgram(program);
  const built: Built = { program, state: 'pending', loc: { time: null, res: null, progress: null, pressure: null, contact: null, tint: null, intensity: null, radius: null } };
  rt.programs.set(id, built);

  /* Asking for the link status is what waits, so it is asked only once the
     program reports itself complete, or, where the browser cannot say, in idle
     time and never while a press is being handled. */
  const finish = () => {
    if (runtime !== rt || built.state !== 'pending') return;
    if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const u = (n: string) => gl.getUniformLocation(program, n);
      built.loc = { time: u('u_time'), res: u('u_resolution'), progress: u('u_progress'), pressure: u('u_pressure'), contact: u('u_contact'), tint: u('u_tint'), intensity: u('u_intensity'), radius: u('u_radius') };
      built.state = 'ready';
    } else {
      built.state = 'failed';
      if (!gl.isContextLost()) console.warn('[prismata shader] left the surface as drawn:', id, shaders.map((s) => gl.getShaderInfoLog(s)).join(' ') || gl.getProgramInfoLog(program));
    }
    for (const s of shaders) gl.deleteShader(s);
  };
  if (rt.completion === null) whenIdle(finish);
  else {
    const completion = rt.completion;
    const poll = () => {
      if (runtime !== rt) return;
      if (gl.isContextLost() || gl.getProgramParameter(program, completion)) finish();
      else setTimeout(poll, 30);
    };
    setTimeout(poll, 0);
  }
  return built;
}

/** Build the page's shaders ahead of the first press, in idle time. A page with
 *  a shader surface calls this when it mounts; a page without one never starts
 *  a context. Resolves to whether the shaders can play here. */
export function warm(ids: readonly ShaderId[] = Object.keys(SOURCES) as ShaderId[]): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') { resolve(false); return; }
    whenIdle(() => {
      const rt = start();
      if (rt) for (const id of ids) build(rt, id);
      resolve(!!rt);
    });
  });
}

export function play(el: HTMLElement | null, shader: ShaderId, o: PlayOptions): void {
  if (!el || !permitted(o)) return;
  active.get(el)?.();

  /* Nothing is started or built while a press is being handled. A shader that
     is not ready plays nothing this time, and is ready for the next. */
  const rt = runtime;
  const built = rt?.programs.get(shader);
  if (!rt || built?.state !== 'ready') { if (runtime !== null && !built) void warm([shader]); return; }
  const { gl } = rt;

  const recipe = motion.find((r) => r.id === o.recipe);
  const speed = o.motionSpeed ?? 1;
  const duration = Math.min(5000, (recipe?.duration ?? 600) / speed);
  const spring = recipe?.spring ?? { stiffness: 170, damping: 26, mass: 1 };

  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const canvas = document.createElement('canvas');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const width = canvas.width = Math.round(rect.width * dpr);
  const height = canvas.height = Math.round(rect.height * dpr);
  const surface = canvas.getContext('2d');
  if (!surface) return;
  /* The context's canvas only grows, because resizing it reallocates its buffer. */
  if (rt.canvas.width < width) rt.canvas.width = width;
  if (rt.canvas.height < height) rt.canvas.height = height;
  canvas.setAttribute('aria-hidden', 'true');
  const radius = getComputedStyle(el).borderRadius;
  Object.assign(canvas.style, {
    position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none',
    mixBlendMode: BLEND[shader] ?? 'screen', borderRadius: radius, zIndex: '-1',
  });

  const prevPosition = el.style.position, prevIsolation = el.style.isolation;
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.style.isolation = 'isolate';
  el.appendChild(canvas);

  const shortSide = Math.min(rect.width, rect.height) || 1;
  const cornerRadius = Math.min(0.5, (parseFloat(radius) || 0) / shortSide);
  const tint = tintOf(el);
  const contact = o.contact ?? [0.5, 0.5];
  const { loc } = built;
  const started = performance.now();
  let frame = 0;

  const stop = () => {
    cancelAnimationFrame(frame);
    canvas.remove();
    el.style.position = prevPosition;
    el.style.isolation = prevIsolation;
    stops.delete(stop);
    active.delete(el);
  };
  stops.add(stop);
  active.set(el, stop);

  const draw = (now: number) => {
    const elapsed = now - started;
    if (elapsed >= duration || !permitted(o) || gl.isContextLost()) { stop(); return; }
    const seconds = (elapsed / 1000) * speed;
    gl.viewport(0, 0, width, height);
    gl.scissor(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(built.program);
    gl.uniform1f(loc.time, seconds);
    gl.uniform2f(loc.res, width, height);
    gl.uniform1f(loc.progress, Math.max(0, Math.min(1, springAt(seconds, spring.stiffness, spring.damping, spring.mass))));
    gl.uniform1f(loc.pressure, o.pressure ?? 0);
    gl.uniform2f(loc.contact, contact[0], 1 - contact[1]);
    gl.uniform3f(loc.tint, tint[0], tint[1], tint[2]);
    /* Fade out over the last fifth so the hand-back to the resting surface is
       not a cut. */
    const tail = Math.min(1, (duration - elapsed) / (duration * 0.2));
    gl.uniform1f(loc.intensity, (o.intensity ?? 1) * tail);
    gl.uniform1f(loc.radius, cornerRadius);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    /* GL's origin is the bottom left, so the frame sits at the foot of the
       context's canvas. Copied now, before the browser clears the buffer. */
    surface.clearRect(0, 0, width, height);
    surface.drawImage(rt.canvas, 0, rt.canvas.height - height, width, height, 0, 0, width, height);
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
}

/* Contact point of a pointer event inside an element, for `contact`. */
export function contactOf(el: HTMLElement, e: { clientX: number; clientY: number }): [number, number] {
  const r = el.getBoundingClientRect();
  return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))];
}

