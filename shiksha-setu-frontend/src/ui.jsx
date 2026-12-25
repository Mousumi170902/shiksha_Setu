import { createPortal } from "react-dom";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { files } from "./api.js";

export const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export const go = (path) => (window.location.hash = path);
export const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
export const priceOf = (course) =>
  course.type === "Free" ? 0 : Math.round((Number(course.fee) * (100 - (course.discountInPercent || 0))) / 100);
export const fullName = (user) => [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Unnamed";
export const dateOf = (millis) => new Date(Number(millis)).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
export const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
export const bySrNo = (a, b) => Number(a.srNo) - Number(b.srNo);

/** Loads data when `deps` change; `reload` fetches it again. */
export function useData(load, deps) {
  const [state, setState] = useState({ data: null, error: "", loading: true });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let live = true;
    load().then(
      (data) => live && setState({ data, error: "", loading: false }),
      (error) => live && setState({ data: null, error: error.message, loading: false }),
    );
    return () => {
      live = false;
    };
  }, [...deps, version]); // eslint-disable-line
  return { ...state, reload: useCallback(() => setVersion((v) => v + 1), []) };
}

export function Status({ loading, error }) {
  if (loading) return <div className="loader" role="status" aria-label="Loading"><i /><i /><i /></div>;
  if (error) return <p className="notice error">{error}</p>;
  return null;
}

export const Empty = ({ children }) => <p className="notice">{children}</p>;

/** A card that leans towards the pointer. */
export function Tilt({ as: Tag = "div", className = "", children, ...rest }) {
  const ref = useRef(null);
  const move = (event) => {
    if (event.pointerType !== "mouse") return;
    const box = ref.current.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    ref.current.style.setProperty("--rx", `${-y * 9}deg`);
    ref.current.style.setProperty("--ry", `${x * 11}deg`);
    ref.current.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    ref.current.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  };
  const rest0 = () => {
    ref.current.style.setProperty("--rx", "0deg");
    ref.current.style.setProperty("--ry", "0deg");
  };
  return (
    <Tag ref={ref} className={`tilt ${className}`} onPointerMove={move} onPointerLeave={rest0} {...rest}>
      {children}
    </Tag>
  );
}

/** Fades its content in when it is scrolled into view. */
export function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && (setSeen(true), observer.disconnect()), { threshold: 0.1 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${seen ? "seen" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function Count({ value, format = (n) => n }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 900);
      setShown(Math.round(value * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{format(shown)}</>;
}

export const Stat = ({ label, value, format }) => (
  <Tilt className="stat">
    <b><Count value={Number(value) || 0} format={format} /></b>
    <span>{label}</span>
  </Tilt>
);

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  // Rendered on <body>: inside the animated page it would sit underneath the navigation bar.
  return createPortal(
    <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <header>
          <h3>{title}</h3>
          <button type="button" className="icon" onClick={onClose} aria-label="Close">×</button>
        </header>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export const Field = ({ label, as: Tag = "input", wide, children, ...rest }) => (
  <label className={`field ${wide ? "wide" : ""}`}>
    <span>{label}</span>
    <Tag {...rest}>{children}</Tag>
  </label>
);

/** A form that hands over its values as an object and shows progress and errors. */
export function Form({ onSubmit, submit, children, reset }) {
  const [busy, setBusy] = useState(false);
  const { toast } = useApp();
  const handle = async (event) => {
    event.preventDefault();
    const element = event.currentTarget;
    const values = {};
    for (const input of element.elements) {
      if (!input.name) continue;
      values[input.name] = input.type === "file" ? input.files[0] : input.value.trim();
    }
    setBusy(true);
    try {
      await onSubmit(values);
      if (reset) element.reset();
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="form" onSubmit={handle}>
      {children}
      <button className="btn primary wide" disabled={busy}>{busy ? "Please wait…" : submit}</button>
    </form>
  );
}

/** The course thumbnail, or drawn art when there is none. */
export function Art({ course }) {
  const [broken, setBroken] = useState(false);
  const source = files.image(course.thumbnail);
  if (source && !broken) return <img className="art" src={source} alt="" onError={() => setBroken(true)} />;
  const hue = [28, 345, 255, 190, 140, 45][course.id % 6];
  return (
    <div className="art drawn" style={{ "--hue": hue }} aria-hidden="true">
      <div className="stack"><i /><i /><i /></div>
      <b>{course.name.slice(0, 1)}</b>
    </div>
  );
}

export function Price({ course }) {
  if (course.type === "Free") return <strong className="price free">Free</strong>;
  return (
    <span className="price-row">
      <strong className="price">{money(priceOf(course))}</strong>
      {course.discountInPercent > 0 && <><s>{money(course.fee)}</s><em>{course.discountInPercent}% off</em></>}
    </span>
  );
}
