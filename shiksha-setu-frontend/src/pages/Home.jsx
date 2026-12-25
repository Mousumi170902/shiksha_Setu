import { useState } from "react";
import { api } from "../api.js";
import Scene from "../Scene.jsx";
import { Art, Empty, Price, Reveal, Stat, Status, Tilt, fullName, useApp, useData } from "../ui.jsx";

export function CourseCard({ course, note }) {
  return (
    <Tilt as="a" className="card course" href={`#/course/${course.id}`}>
      <Art course={course} />
      <div className="body">
        <span className="tag">{course.category?.name}</span>
        <h3>{course.name}</h3>
        <p>{course.description}</p>
        <footer>
          <span className="by">{fullName(course.mentor)}</span>
          {note || <Price course={course} />}
        </footer>
      </div>
    </Tilt>
  );
}

export default function Home() {
  const { user } = useApp();
  const { data, loading, error } = useData(() => Promise.all([api.courses(), api.categories()]), []);
  const [courses, categories] = data || [[], []];
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(0);

  const shown = courses.filter(
    (c) => (!category || c.category?.id === category) && `${c.name} ${c.description}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const mentors = new Set(courses.map((c) => c.mentor?.id)).size;

  return (
    <>
      <section className="hero">
        <div className="words">
          <p className="kicker">Learning management system</p>
          <h1><span>Learn it.</span> <span>Build it.</span> <span className="grad">Teach it.</span></h1>
          <p>Courses split into sections and video lessons. Students enrol, mentors publish, admins keep it in order.</p>
          <div className="actions">
            <button className="btn primary" onClick={() => document.getElementById("catalog").scrollIntoView({ behavior: "smooth" })}>
              Browse courses
            </button>
            {!user && <a className="btn ghost" href="#/register">Create an account</a>}
          </div>
        </div>
        <Scene />
      </section>

      <Status loading={loading} error={error} />

      {data && (
        <>
          <Reveal className="stats">
            <Stat label="Courses" value={courses.length} />
            <Stat label="Categories" value={categories.length} />
            <Stat label="Mentors teaching" value={mentors} />
            <Stat label="Free courses" value={courses.filter((c) => c.type === "Free").length} />
          </Reveal>

          <section id="catalog" className="catalog">
            <div className="bar">
              <h2>Courses</h2>
              <input type="search" placeholder="Search courses" aria-label="Search courses" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <div className="chips">
              <button className={!category ? "on" : ""} onClick={() => setCategory(0)}>All</button>
              {categories.map((c) => (
                <button key={c.id} className={category === c.id ? "on" : ""} onClick={() => setCategory(c.id)}>{c.name}</button>
              ))}
            </div>
            {shown.length === 0 && <Empty>{courses.length ? "No course matches that search." : "No courses yet. A mentor can publish the first one."}</Empty>}
            <div className="grid">
              {shown.map((course, i) => (
                <Reveal key={course.id} delay={(i % 3) * 90}><CourseCard course={course} /></Reveal>
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}
