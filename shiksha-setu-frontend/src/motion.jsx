// The moving parts of the site: scroll effects, the hero preview, marquees, feature cards and tabs.
import { useEffect, useRef, useState } from "react";
import { Icon } from "./art.jsx";
import { photo } from "./photos.js";

export const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Calls `update` on scroll and resize, at most once per frame. */
function useOnScroll(update) {
  useEffect(() => {
    let frame = 0;
    const run = () => {
      frame = 0;
      update();
    };
    const queue = () => (frame ||= requestAnimationFrame(run));
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []); // eslint-disable-line
}

export function useScrolled(after = 40) {
  const [scrolled, setScrolled] = useState(false);
  useOnScroll(() => setScrolled(window.scrollY > after));
  return scrolled;
}

export function ScrollBar() {
  const ref = useRef(null);
  useOnScroll(() => {
    const room = document.documentElement.scrollHeight - window.innerHeight;
    ref.current.style.transform = `scaleX(${room > 0 ? Math.min(1, window.scrollY / room) : 0})`;
  });
  return <div ref={ref} className="scroll-bar" aria-hidden="true" />;
}

/** Ticks up every `ms`; stays at 0 when the visitor prefers less motion. */
function useTick(ms, paused = false) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (paused || still()) return;
    const timer = setInterval(() => setTick((t) => t + 1), ms);
    return () => clearInterval(timer);
  }, [ms, paused]);
  return tick;
}

/** Types each word, rubs it out and moves to the next. */
export function Typed({ words }) {
  const [state, setState] = useState({ word: 0, length: still() ? words[0].length : 0, erasing: false });
  useEffect(() => {
    if (still()) return;
    const full = words[state.word];
    const done = !state.erasing && state.length === full.length;
    const timer = setTimeout(() => {
      setState((s) => {
        if (done) return { ...s, erasing: true };
        if (s.erasing && s.length === 0) return { word: (s.word + 1) % words.length, length: 1, erasing: false };
        return { ...s, length: s.length + (s.erasing ? -1 : 1) };
      });
    }, done ? 1600 : state.erasing ? 40 : 85);
    return () => clearTimeout(timer);
  }, [state, words]);
  return (
    <span className="typed" aria-label={words[0]}>
      <span aria-hidden="true">{words[state.word].slice(0, state.length) || "\u200b"}</span>
    </span>
  );
}

const FLOATERS = [
  ["photo", "code", "f1"],
  ["icon", "code", "f2"],
  ["photo", "data", "f3"],
  ["icon", "database", "f4"],
  ["photo", "study", "f5"],
  ["icon", "cap", "f6"],
];

export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <i className="glow one" />
      <i className="glow two" />
      <i className="ring outer" />
      <i className="ring inner" />
      {FLOATERS.map(([kind, name, place]) => (
        <span key={place} className={`floater ${kind} ${place}`}>
          {kind === "photo" ? <img src={photo(name)} alt="" /> : <Icon name={name} size={26} />}
        </span>
      ))}
    </div>
  );
}

const PREVIEW = ["What a REST API is", "Your first controller", "Returning JSON", "Entities and repositories", "JWT login"];

/** A preview of the lesson player that starts tilted and lies flat as it scrolls into view. */
export function Showcase() {
  const ref = useRef(null);
  useOnScroll(() => {
    if (still()) return;
    const { top } = ref.current.getBoundingClientRect();
    const progress = 1 - Math.min(1, Math.max(0, (top - window.innerHeight * 0.14) / (window.innerHeight * 0.6)));
    ref.current.style.setProperty("--p", progress.toFixed(3));
  });
  const active = useTick(2200) % PREVIEW.length;
  return (
    <div className="showcase" ref={ref} aria-hidden="true">
      <div className="window">
        <div className="chrome"><i /><i /><i /><span>Spring Boot REST APIs</span></div>
        <div className="inside">
          <div className="video">
            <img src={photo("code")} alt="" />
            <span className="play"><Icon name="play" size={26} /></span>
            <div className="track"><b key={active} /></div>
          </div>
          <ul>
            {PREVIEW.map((name, i) => (
              <li key={name} className={i === active ? "on" : i < active ? "done" : ""}>
                <i><Icon name={i < active ? "check" : "play"} size={12} /></i>
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="pop left"><Icon name="check" size={18} /> Lesson complete</div>
      <div className="pop right"><Icon name="file" size={18} /> Notes ready</div>
    </div>
  );
}

/** An endless row. The items are repeated so the loop has no gap. */
export function Marquee({ items, reverse = false, render }) {
  if (!items.length) return null;
  const run = Array.from({ length: Math.ceil(8 / items.length) }, () => items).flat();
  return (
    <div className={`marquee ${reverse ? "reverse" : ""}`}>
      <div style={{ animationDuration: `${run.length * 4}s` }}>
        {[0, 1].map((copy) => (
          <div key={copy} className="run" aria-hidden={copy > 0 || run.length > items.length}>
            {run.map((item, i) => <span key={i}>{render(item)}</span>)}
          </div>
        ))}
      </div>
    </div>
  );
}

const QUERIES = ["spring boot", "react", "sql joins", "power bi"];

export function Features() {
  const done = useTick(1100) % 5;
  return (
    <div className="bento">
      <article className="wide">
        <div className="demo checklist">
          {["Getting started", "Working with data", "Securing the API", "Ship it"].map((name, i) => (
            <p key={name} className={i < done ? "done" : ""}><i><Icon name="check" size={13} /></i>{name}<span /></p>
          ))}
        </div>
        <h3>Lessons in clear sections</h3>
        <p>Every course is split into sections and short video lessons, so you know what comes next.</p>
      </article>
      <article>
        <div className="demo picture">
          <img src={photo("notes")} alt="" loading="lazy" />
          <span className="chip"><Icon name="file" size={16} /> course-notes.pdf</span>
        </div>
        <h3>Notes you keep</h3>
        <p>Download the course notes and revise whenever you like.</p>
      </article>
      <article>
        <div className="demo finder">
          <div className="box"><Icon name="search" size={16} /><Typed words={QUERIES} /></div>
          <div className="tags">{["Free", "Paid", "Newest", "Price"].map((tag, i) => <span key={tag} style={{ animationDelay: `${i * 0.5}s` }}>{tag}</span>)}</div>
        </div>
        <h3>Find the right course</h3>
        <p>Search, filter by category or price, and sort the list your way.</p>
      </article>
      <article className="wide">
        <div className="demo studio">
          {[45, 70, 52, 88, 64, 96, 76].map((height, i) => <i key={i} style={{ "--h": `${height}%`, animationDelay: `${i * 0.18}s` }} />)}
        </div>
        <h3>A studio for mentors</h3>
        <p>Publish a course, add lessons and follow your enrolments and earnings in one place.</p>
      </article>
    </div>
  );
}

const STEPS = [
  ["search", "Find a course", "Browse by category or search for the skill you want.", "study"],
  ["play", "Enrol and watch", "Lessons are grouped into sections, so you always know what comes next.", "desk"],
  ["file", "Keep the notes", "Download the course notes and revise whenever you like.", "notes"],
];
const STEP_TIME = 4500;

/** Three steps that advance on their own; hovering pauses them and clicking picks one. */
export function HowTabs() {
  const [step, setStep] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held || still()) return;
    const timer = setTimeout(() => setStep((s) => (s + 1) % STEPS.length), STEP_TIME);
    return () => clearTimeout(timer);
  }, [step, held]);
  return (
    <div className="how" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}>
      <ol>
        {STEPS.map(([icon, title, text], i) => (
          <li key={title}>
            <button className={i === step ? "on" : ""} aria-pressed={i === step} onClick={() => setStep(i)}>
              <span><Icon name={icon} size={22} /></span>
              <b>{title}</b>
              <small>{text}</small>
              {i === step && <em key={`${step}-${held}`} className={held || still() ? "held" : ""} style={{ animationDuration: `${STEP_TIME}ms` }} />}
            </button>
          </li>
        ))}
      </ol>
      <div className="stage">
        {STEPS.map(([, title, , picture], i) => <img key={title} className={i === step ? "on" : ""} src={photo(picture)} alt="" loading="lazy" />)}
      </div>
    </div>
  );
}

/** Tilts a card towards the pointer and moves a spotlight with it. */
export const tilt = {
  onPointerMove: (event) => {
    if (event.pointerType !== "mouse" || still()) return;
    const card = event.currentTarget;
    const box = card.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    card.style.setProperty("--x", `${x * 100}%`);
    card.style.setProperty("--y", `${y * 100}%`);
    card.style.setProperty("--ry", `${(x - 0.5) * 9}deg`);
    card.style.setProperty("--rx", `${(0.5 - y) * 9}deg`);
  },
  onPointerLeave: (event) => {
    event.currentTarget.style.setProperty("--rx", "0deg");
    event.currentTarget.style.setProperty("--ry", "0deg");
  },
};
