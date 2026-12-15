import { useEffect, useRef, useState } from "react";
import useAnimation from "../useAnimation";

const VERTEX = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

// Follows each ray of light as gravity bends it around the black hole.
const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform vec2 center;
uniform float zoom;
uniform float time;
uniform vec2 look;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}

vec3 stars(vec3 d) {
  vec3 c = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    float s = 46.0 + float(i) * 48.0;
    vec3 cell = floor(d * s);
    float h = hash(cell + 7.0);
    vec3 off = fract(d * s) - 0.5;
    float lit = step(0.965, h) * smoothstep(0.3, 0.0, length(off));
    c += lit * mix(vec3(0.85, 0.7, 1.0), vec3(0.7, 0.93, 1.0), fract(h * 91.0)) * (0.35 + 0.65 * fract(h * 37.0));
  }
  return c;
}

float streaks(vec3 q, float r, float age) {
  float a = age * 5.7 / pow(r, 1.5);
  float c = cos(a), s = sin(a);
  vec2 u = mat2(c, -s, s, c) * q.xz / r;
  float n = noise(vec3(u * 2.2, r * 3.2));
  n += 0.5 * noise(vec3(u * 5.0, r * 8.0 + 9.0));
  return n / 1.5;
}

vec4 disk(vec3 q, vec3 toEye, float r) {
  float x = (r - 2.3) / 5.0;
  // Two overlapping copies, so the swirl never winds up too tightly.
  float a = fract(time / 16.0), b = fract(time / 16.0 + 0.5);
  float n = mix(streaks(q, r, a * 16.0), streaks(q, r + 5.0, b * 16.0), abs(a * 2.0 - 1.0));
  float body = smoothstep(0.0, 0.07, x) * pow(max(1.0 - x, 0.0), 1.4);
  float glow = body * (0.22 + 1.9 * n * n);
  vec3 hue = mix(vec3(0.82, 0.96, 1.0), vec3(0.45, 0.72, 1.0), smoothstep(0.0, 0.2, x));
  hue = mix(hue, vec3(0.8, 0.42, 1.0), smoothstep(0.12, 0.5, x));
  hue = mix(hue, vec3(0.42, 0.12, 0.72), smoothstep(0.5, 1.0, x));
  // The side spinning toward the viewer looks brighter.
  vec3 spin = normalize(vec3(-q.z, 0.0, q.x));
  float beam = pow(1.0 + 0.5 * dot(spin, normalize(toEye)) * inversesqrt(r * 0.4), 3.0);
  return vec4(hue * glow * beam * 2.1, clamp(glow * 1.3, 0.0, 0.95));
}

void main() {
  vec2 uv = (gl_FragCoord.xy - center * size) / zoom;
  float roll = 0.36 + look.x * 0.07;
  uv = mat2(cos(roll), -sin(roll), sin(roll), cos(roll)) * uv;

  float tilt = 0.17 + look.y * 0.1;
  vec3 p = 15.0 * vec3(0.0, sin(tilt), -cos(tilt));
  vec3 fwd = normalize(-p);
  vec3 right = normalize(cross(vec3(0, 1, 0), fwd));
  vec3 v = normalize(fwd * 1.5 + uv.x * right + uv.y * cross(fwd, right));

  vec3 m = cross(p, v);
  float h2 = dot(m, m);
  vec3 col = vec3(0.0);
  float through = 1.0;
  float closest = 99.0;
  bool fell = false;
  int crossings = 0;

  for (int i = 0; i < 110; i++) {
    float r = length(p);
    closest = min(closest, r);
    if (r < 1.0) { fell = true; break; }
    if (r > 17.0 && dot(p, v) > 0.0) break;
    float dt = clamp(r * 0.11, 0.05, 1.1);
    v += -1.5 * h2 * p / pow(r, 5.0) * dt;
    vec3 next = p + v * dt;
    if (p.y * next.y < 0.0) {
      vec3 q = mix(p, next, p.y / (p.y - next.y));
      float qr = length(q);
      crossings++;
      // Later crossings are thinner than a pixel and would only sparkle.
      if (crossings < 3 && qr > 2.3 && qr < 7.3) {
        vec4 d = disk(q, -v, qr);
        col += through * d.rgb;
        through *= 1.0 - d.a;
      }
    }
    p = next;
  }
  if (!fell) {
    col += through * stars(normalize(v)) * smoothstep(1.6, 3.2, closest);
    col += through * vec3(0.22, 0.1, 0.4) / (1.0 + closest * closest * 0.35);
    col += through * vec3(0.022, 0.019, 0.041);
  }
  col = 1.0 - exp(-col * 1.25);
  gl_FragColor = vec4(col, 1.0);
}
`;

function createRenderer(canvas) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const at = (name) => gl.getUniformLocation(program, name);
  return { gl, size: at("size"), center: at("center"), zoom: at("zoom"), time: at("time"), look: at("look") };
}

export default function BlackHole() {
  const canvasRef = useRef(null);
  const renderer = useRef(null);
  const state = useRef({ quality: 0.8, slow: 0, last: 0, x: 0, y: 0, toX: 0, toY: 0 });
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    renderer.current = createRenderer(canvas);
    if (!renderer.current) setSupported(false);

    const onMove = (e) => {
      state.current.toX = (e.clientX / window.innerWidth) * 2 - 1;
      state.current.toY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onLost = () => {
      renderer.current = null;
      setSupported(false);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("webglcontextlost", onLost);
    return () => {
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("webglcontextlost", onLost);
    };
  }, []);

  useAnimation(canvasRef, (time) => {
    const r = renderer.current;
    if (!r) return;
    const canvas = canvasRef.current;
    const s = state.current;

    // Lower the resolution if this device can't keep up.
    const delta = time - s.last;
    s.last = time;
    if (delta > 0.028 && delta < 0.5) s.slow += 1;
    else s.slow = Math.max(0, s.slow - 0.5);
    if (s.slow > 12 && s.quality > 0.3) {
      s.quality *= 0.75;
      s.slow = 0;
    }

    const { clientWidth, clientHeight } = canvas;
    const narrow = clientWidth < 800;
    const scale = s.quality * (narrow ? 1.6 : 1);
    const width = Math.max(1, Math.round(clientWidth * scale));
    const height = Math.max(1, Math.round(clientHeight * scale));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    s.x += (s.toX - s.x) * 0.04;
    s.y += (s.toY - s.y) * 0.04;

    const { gl } = r;
    gl.viewport(0, 0, width, height);
    gl.uniform2f(r.size, width, height);
    gl.uniform2f(r.center, narrow ? 0.54 : 0.7, narrow ? 0.7 : 0.53);
    gl.uniform1f(r.zoom, narrow ? Math.min(width, height * 0.62) * 0.95 : Math.min(height, width * 0.62));
    gl.uniform1f(r.time, time % 1600);
    gl.uniform2f(r.look, s.x, s.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });

  return (
    <div className={`black-hole ${supported ? "" : "black-hole-still"}`} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
