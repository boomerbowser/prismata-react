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

/* Asked once, in the browser: this module is also evaluated on the server. */
let support: boolean | undefined;
const supported = () => {
  if (support === undefined) {
    try { support = typeof document !== 'undefined' && !!document.createElement('canvas').getContext('webgl2'); } catch { support = false; }
  }
  return support;
};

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

const active = new WeakMap<HTMLElement, () => void>();

export function play(el: HTMLElement | null, shader: ShaderId, o: PlayOptions): void {
  if (!el || !permitted(o)) return;
  active.get(el)?.();

  const recipe = motion.find((r) => r.id === o.recipe);
  const speed = o.motionSpeed ?? 1;
  const duration = Math.min(5000, (recipe?.duration ?? 600) / speed);
  const spring = recipe?.spring ?? { stiffness: 170, damping: 26, mass: 1 };

  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const canvas = document.createElement('canvas');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  canvas.setAttribute('aria-hidden', 'true');
  const radius = getComputedStyle(el).borderRadius;
  Object.assign(canvas.style, {
    position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none',
    mixBlendMode: BLEND[shader] ?? 'screen', borderRadius: radius, zIndex: '-1',
  });
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false });
  if (!gl) return;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'compile');
    return s;
  };
  const body = SOURCES[shader];
  const version = body.match(/^\s*#version[^\n]*\n/);
  const fragment = version ? version[0] + common + body.slice(version[0].length) : common + body;
  let program: WebGLProgram;
  try {
    program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('link');
  } catch (e) {
    console.warn('[prismata shader] left the surface as drawn:', e);
    return;
  }
  gl.useProgram(program);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  /* No GL blending. The buffer is cleared every frame, so blending would only
     multiply the shader's alpha by itself (0.38 becomes 0.14) before the page
     composites the canvas with the manifest's CSS blend mode, which is the one
     blend the contract specifies. */
  const u = (n: string) => gl.getUniformLocation(program, n);
  const loc = { time: u('u_time'), res: u('u_resolution'), progress: u('u_progress'), pressure: u('u_pressure'), contact: u('u_contact'), tint: u('u_tint'), intensity: u('u_intensity'), radius: u('u_radius') };

  const prevPosition = el.style.position, prevIsolation = el.style.isolation;
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.style.isolation = 'isolate';
  el.appendChild(canvas);

  const shortSide = Math.min(rect.width, rect.height) || 1;
  const cornerRadius = Math.min(0.5, (parseFloat(radius) || 0) / shortSide);
  const tint = tintOf(el);
  const contact = o.contact ?? [0.5, 0.5];
  const started = performance.now();
  let frame = 0;

  const stop = () => {
    cancelAnimationFrame(frame);
    canvas.remove();
    el.style.position = prevPosition;
    el.style.isolation = prevIsolation;
    try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch { /* */ }
    active.delete(el);
  };
  active.set(el, stop);

  const draw = (now: number) => {
    const elapsed = now - started;
    if (elapsed >= duration || !permitted(o)) { stop(); return; }
    const seconds = (elapsed / 1000) * speed;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(loc.time, seconds);
    gl.uniform2f(loc.res, canvas.width, canvas.height);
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
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
}

/* Contact point of a pointer event inside an element, for `contact`. */
export function contactOf(el: HTMLElement, e: { clientX: number; clientY: number }): [number, number] {
  const r = el.getBoundingClientRect();
  return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))];
}

export const shaderSupport = () => supported();
