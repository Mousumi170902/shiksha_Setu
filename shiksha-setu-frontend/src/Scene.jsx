import { useEffect, useRef } from "react";

// A turning 3D cloud of points that changes shape: a graduation cap, an open book, a globe.
const COUNT = 420;

const shapes = [
  // graduation cap
  (i, r) => {
    if (i < COUNT * 0.65) return [(r() - 0.5) * 2.3, -0.25 + (r() - 0.5) * 0.06, (r() - 0.5) * 2.3];
    if (i < COUNT * 0.92) {
      const a = r() * Math.PI * 2;
      return [Math.cos(a) * 0.68, -0.18 + r() * 0.62, Math.sin(a) * 0.68];
    }
    const t = r();
    return [t * 1.05, -0.28 + Math.max(0, t - 0.55) * 1.9, t * 0.5];
  },
  // open book
  (i, r) => {
    const side = i % 2 ? 1 : -1;
    const u = r();
    const v = r();
    return [side * u * 1.35, -Math.sin(u * Math.PI) * 0.32 - u * 0.35 + 0.3 + (r() < 0.25 ? r() * 0.2 : 0), (v - 0.5) * 1.8];
  },
  // globe
  (i) => {
    const y = 1 - (i / (COUNT - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    return [Math.cos(a) * radius * 1.15, y * 1.15, Math.sin(a) * radius * 1.15];
  },
];

export default function Scene() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas.getContext("2d");
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const clouds = shapes.map((shape) => Array.from({ length: COUNT }, (_, i) => shape(i, random)));
    const points = clouds[0].map((p) => [...p]);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      ({ width, height } = canvas.getBoundingClientRect());
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (time) => {
      const target = clouds[Math.floor(time / 5200) % clouds.length];
      const turn = time / 3800;
      const cos = Math.cos(turn);
      const sin = Math.sin(turn);
      const scale = Math.min(width, height) * 0.31;
      context.clearRect(0, 0, width, height);
      points.forEach((point, i) => {
        for (let axis = 0; axis < 3; axis++) point[axis] += (target[i][axis] - point[axis]) * (still ? 1 : 0.045);
        const [x, y, z] = point;
        const x1 = x * cos + z * sin;
        const z1 = z * cos - x * sin;
        const y1 = y * 0.9 - z1 * 0.42;
        const depth = y * 0.42 + z1 * 0.9;
        const near = 1 + depth * 0.18;
        context.globalAlpha = Math.max(0.15, Math.min(1, 0.6 + depth * 0.35));
        context.fillStyle = i % 9 === 0 ? "#ffffff" : i % 3 === 0 ? "#ff6f91" : i % 3 === 1 ? "#ffb454" : "#9b8cff";
        context.beginPath();
        context.arc(width / 2 + x1 * scale * near, height / 2 + y1 * scale * near, Math.max(0.6, 1.7 * near), 0, Math.PI * 2);
        context.fill();
      });
      if (!still && visible) frame = requestAnimationFrame(draw);
    };

    resize();
    const sizes = new ResizeObserver(() => {
      resize();
      if (still) draw(0);
    });
    sizes.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(draw);
    });
    seen.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      seen.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="scene" aria-hidden="true" />;
}
