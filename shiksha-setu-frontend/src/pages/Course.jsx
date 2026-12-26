import { useState } from "react";
import { DEMO, api, files } from "../api.js";
import { Icon } from "../art.jsx";
import { coverPhoto } from "../photos.js";
import { Art, Empty, Modal, Price, Reveal, Status, bySrNo, fullName, go, money, plural, priceOf, useApp, useData } from "../ui.jsx";

// The backend saves whatever card details it receives, so this screen never asks for any.
const TEST_CARD = { cardNo: "4111111111111111", nameOnCard: "Test Card", cvv: "000", expiryDate: "12/30" };

export default function Course({ id }) {
  const { user, toast } = useApp();
  const { data, loading, error, reload } = useData(async () => {
    const mine = user?.role === "Student" ? await api.myBookings(user.id) : [];
    const enrolled = mine.some((b) => b.course.id === id);
    const owner = user?.role === "Mentor" || user?.role === "Admin";
    const course = await api.course(id, enrolled || owner);
    return { course, enrolled, canWatch: enrolled || course.mentor?.id === user?.id || user?.role === "Admin" };
  }, [id, user?.id]);

  const [open, setOpen] = useState(0);
  const [lesson, setLesson] = useState(null);
  const [paying, setPaying] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!data) return <div className="wrap"><Status loading={loading} error={error} /></div>;
  const { course, enrolled, canWatch } = data;
  const sections = [...(course.sections || [])].sort(bySrNo);
  const lessons = sections.reduce((sum, s) => sum + s.courseSectionTopics.length, 0);
  const detail = course.mentor?.mentorDetail;
  const price = priceOf(course);

  const enrol = async () => {
    setBusy(true);
    try {
      await api.enrol({ courseId: course.id, customerId: user.id, amount: price, ...TEST_CARD });
      toast("You are enrolled. Happy learning!");
      setPaying(false);
      reload();
    } catch (problem) {
      toast(problem.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const action = () => {
    if (enrolled) return <p className="notice good">✓ You are enrolled in this course.</p>;
    if (!user) return <button className="btn primary wide" onClick={() => go("/login")}>Log in to enrol</button>;
    if (user.role !== "Student") return <p className="notice">Only students can enrol.</p>;
    return (
      <button className="btn primary wide" disabled={busy} onClick={course.type === "Free" ? enrol : () => setPaying(true)}>
        {course.type === "Free" ? "Enrol for free" : "Enrol now"}
      </button>
    );
  };

  const includes = [
    ["list", plural(sections.length, "section")],
    ["play", plural(lessons, "video lesson")],
    course.notesFileName && ["file", "Course notes to download"],
    ["user", "Taught by " + fullName(course.mentor)],
  ].filter(Boolean);

  return (
    <>
      <section className="banner course-banner">
        <img className="banner-photo" src={coverPhoto(course)} alt="" />
        <div className="wrap">
          <div>
            <p className="crumbs"><a href="#/">Courses</a> / {course.category?.name}</p>
            <h1>{course.name}</h1>
            <p>{course.description}</p>
            <p className="meta">{plural(sections.length, "section")} · {plural(lessons, "lesson")} · Taught by {fullName(course.mentor)}</p>
          </div>
        </div>
      </section>

      <div className="wrap columns">
        <aside className="card buy">
          <Art course={course} />
          <div className="body">
            <Price course={course} />
            {action()}
            {canWatch && files.notes(course.notesFileName) && <a className="btn ghost wide" href={files.notes(course.notesFileName)}>Download notes</a>}
            <h4>This course includes</h4>
            <ul>{includes.map(([icon, label]) => <li key={label}><Icon name={icon} size={17} /> {label}</li>)}</ul>
          </div>
        </aside>

        <section>
          {[course.prerequisite, course.authorCourseNote, course.specialNote].some(Boolean) && (
            <dl className="card facts">
              {[["Before you start", course.prerequisite], ["From your mentor", course.authorCourseNote], ["Note", course.specialNote]]
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
            </dl>
          )}

          <h2>Course content</h2>
          {lesson && (
            <div className="player">
              {files.video(lesson.videoFileName) ? (
                <video key={lesson.id} src={files.video(lesson.videoFileName)} controls autoPlay />
              ) : (
                <div className="screen">
                  <span className="play"><Icon name="play" size={28} /></span>
                  <p>{DEMO ? "The demo has no video files. With the backend running, the lesson plays here." : "No video for this lesson."}</p>
                </div>
              )}
              <h3>{lesson.name}</h3>
            </div>
          )}
          {sections.length === 0 && <Empty>No lessons have been added yet.</Empty>}
          {sections.map((section, index) => (
            <Reveal key={section.id} delay={index * 70}>
              <div className={`accordion ${open === index ? "open" : ""}`}>
                <button onClick={() => setOpen(open === index ? -1 : index)} aria-expanded={open === index}>
                  <b>{section.srNo}</b>
                  <span>{section.name}</span>
                  <small>{plural(section.courseSectionTopics.length, "lesson")}</small>
                </button>
                <ul>
                  {[...section.courseSectionTopics].sort(bySrNo).map((topic) => (
                    <li key={topic.id}>
                      <button disabled={!canWatch} className={lesson?.id === topic.id ? "on" : ""} onClick={() => setLesson(topic)}>
                        <Icon name={canWatch ? "play" : "lock"} size={16} /> {topic.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}

          <h2>Your mentor</h2>
          <div className="card mentor-card">
            <span className="avatar big">{fullName(course.mentor)[0]}</span>
            <div>
              <h3>{fullName(course.mentor)}</h3>
              {detail ? (
                <>
                  <p><b>{detail.profession}</b> · {detail.highestQualification} · {plural(detail.experience, "year")} of experience</p>
                  <p>{detail.bio}</p>
                </>
              ) : (
                <p>This mentor has not added a profile yet.</p>
              )}
            </div>
          </div>
        </section>
      </div>

      {paying && (
        <Modal title="Test payment" onClose={() => setPaying(false)}>
          <div className="pay-card" aria-hidden="true">
            <span>TEST CARD</span>
            <b>4111 1111 1111 1111</b>
            <small>12/30</small>
          </div>
          <p className="notice">No money moves. This project has no payment gateway, so never enter a real card.</p>
          <button className="btn primary wide" disabled={busy} onClick={enrol}>{busy ? "Processing…" : `Pay ${money(price)} (test)`}</button>
        </Modal>
      )}
    </>
  );
}
