import { useState } from "react";
import { api } from "../api.js";
import { Icon, iconFor } from "../art.jsx";
import { Backdrop, Features, HowTabs, Marquee, Showcase, Typed, tilt } from "../motion.jsx";
import { coverPhoto, photo } from "../photos.js";
import { Art, Empty, Price, Reveal, Stat, Status, fullName, plural, useApp, useData } from "../ui.jsx";

export function CourseCard({ course, note }) {
  const lessons = (course.sections || []).reduce((sum, s) => sum + s.courseSectionTopics.length, 0);
  const mentor = fullName(course.mentor);
  return (
    <a className="card course" href={`#/course/${course.id}`} {...tilt}>
      <div className="cover">
        <Art course={course} />
        {course.type === "Free" && <span className="badge">Free</span>}
      </div>
      <div className="body">
        <span className="tag">{course.category?.name}</span>
        <h3>{course.name}</h3>
        <p>{course.description}</p>
        <div className="teacher"><span className="avatar small">{mentor[0]}</span>{mentor}</div>
        <div className="meta">
          <span><Icon name="list" size={15} /> {plural(course.sections?.length || 0, "section")}</span>
          <span><Icon name="play" size={15} /> {plural(lessons, "lesson")}</span>
        </div>
        <footer>{note || <Price course={course} />}<span className="more">View course →</span></footer>
      </div>
    </a>
  );
}

const sorts = {
  newest: ["Newest first", (a, b) => Number(b.addedDateTime) - Number(a.addedDateTime)],
  cheap: ["Price: low to high", (a, b) => (a.type === "Free" ? 0 : a.fee) - (b.type === "Free" ? 0 : b.fee)],
  name: ["Name: A to Z", (a, b) => a.name.localeCompare(b.name)],
};

const LEARN = ["build APIs", "design pages", "query data", "make dashboards"];

/** A section heading that underlines itself as it scrolls in. */
const Title = ({ children }) => (
  <Reveal><h2 className="reveal-title">{children}</h2></Reveal>
);

export default function Home({ query, setQuery }) {
  const { user } = useApp();
  const { data, loading, error } = useData(() => Promise.all([api.courses(), api.categories()]), []);
  const [courses, categories] = data || [[], []];
  const [category, setCategory] = useState(0);
  const [type, setType] = useState("All");
  const [sort, setSort] = useState("newest");

  const shown = courses
    .filter((c) => (!category || c.category?.id === category) && (type === "All" || c.type === type))
    .filter((c) => `${c.name} ${c.description} ${c.category?.name}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort(sorts[sort][1]);

  const toCatalog = () => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  const pick = (id) => {
    setCategory(id);
    toCatalog();
  };

  return (
    <>
      <section className="hero">
        <Backdrop />
        <div className="wrap">
          <div className="words">
            <span className="kicker"><Icon name="book" size={16} /> Online learning</span>
            <h1>Learn how to <Typed words={LEARN} /> one lesson at a time</h1>
            <p>Courses taught by mentors, split into short sections and video lessons, with notes to keep.</p>
            <div className="actions">
              <button className="btn primary big" onClick={toCatalog}>Explore courses</button>
              {!user && <a className="btn ghost big" href="#/register">Join for free</a>}
            </div>
          </div>
        </div>
        <Showcase />
      </section>

      {courses.length > 0 && (
        <div className="marquees">
          <Marquee
            items={courses}
            render={(c) => (
              <a className="pill" href={`#/course/${c.id}`}><img src={coverPhoto(c)} alt="" loading="lazy" />{c.name}</a>
            )}
          />
          <Marquee
            reverse
            items={[...new Set(courses.flatMap((c) => (c.sections || []).flatMap((s) => s.courseSectionTopics.map((t) => t.name))))]}
            render={(topic) => <span className="pill plain">{topic}</span>}
          />
        </div>
      )}

      <div className="wrap">
        <Status loading={loading} error={error} />
        {data && (
          <>
            <Reveal className="stats band">
              <Stat icon="book" label="Courses" value={courses.length} />
              <Stat icon="tag" label="Categories" value={categories.length} />
              <Stat icon="users" label="Mentors teaching" value={new Set(courses.map((c) => c.mentor?.id)).size} />
              <Stat icon="check" label="Free courses" value={courses.filter((c) => c.type === "Free").length} />
            </Reveal>

            <section>
              <Title>Everything you need in one place</Title>
              <Reveal className="zoom"><Features /></Reveal>
            </section>

            {categories.length > 0 && (
              <section>
                <Title>Browse by category</Title>
                <div className="tiles">
                  {categories.map((c, i) => (
                    <Reveal key={c.id} delay={i * 90} className="zoom">
                      <button className="tile" onClick={() => pick(c.id)}>
                        <img src={photo(["classroom", "web", "database", "data"][i] || "books")} alt="" loading="lazy" />
                        <span><Icon name={iconFor(c.name)} size={26} /></span>
                        <b>{c.name}</b>
                        <small>{plural(courses.filter((course) => course.category?.id === c.id).length, "course")}</small>
                      </button>
                    </Reveal>
                  ))}
                </div>
              </section>
            )}

            <section id="catalog">
              <Title>{query.trim() ? `Results for “${query.trim()}”` : "All courses"}</Title>
              <div className="filters">
                <div className="chips">
                  <button className={!category ? "on" : ""} onClick={() => setCategory(0)}>All</button>
                  {categories.map((c) => (
                    <button key={c.id} className={category === c.id ? "on" : ""} onClick={() => setCategory(c.id)}>{c.name}</button>
                  ))}
                </div>
                <div className="selects">
                  <select aria-label="Price" value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="All">Free and paid</option>
                    <option value="Free">Free only</option>
                    <option value="Paid">Paid only</option>
                  </select>
                  <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
                    {Object.entries(sorts).map(([key, [label]]) => <option key={key} value={key}>{label}</option>)}
                  </select>
                </div>
              </div>
              {shown.length === 0 && (
                <Empty>
                  {courses.length ? <>No course matches. <button className="link" onClick={() => { setQuery(""); setCategory(0); setType("All"); }}>Clear filters</button></> : "No courses yet. A mentor can publish the first one."}
                </Empty>
              )}
              <div className="grid">
                {shown.map((course, i) => (
                  <Reveal key={course.id} delay={(i % 3) * 90}><CourseCard course={course} /></Reveal>
                ))}
              </div>
            </section>

            <section>
              <Title>How it works</Title>
              <Reveal><HowTabs /></Reveal>
            </section>

            {!user && (
              <Reveal>
                <section className="teach-band">
                  <div>
                    <h2>Know something well? Teach it.</h2>
                    <p>Create a course, add your lessons and follow your enrolments from the mentor studio.</p>
                    <a className="btn sun big" href="#/register">Become a mentor</a>
                  </div>
                  <img src={photo("mentor")} alt="" loading="lazy" />
                </section>
              </Reveal>
            )}
          </>
        )}
      </div>
    </>
  );
}
