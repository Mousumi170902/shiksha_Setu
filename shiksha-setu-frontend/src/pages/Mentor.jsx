import { useState } from "react";
import { api } from "../api.js";
import { Art, Empty, Field, Form, Modal, Price, Reveal, Stat, Status, bySrNo, money, plural, useApp, useData } from "../ui.jsx";
import { Bars, Portal, Purchases } from "./shared.jsx";

export default function Mentor() {
  const [tab, setTab] = useState("Dashboard");
  return (
    <Portal title="Mentor studio" items={[["Dashboard", "home"], ["My courses", "book"], ["Profile", "user"]]} value={tab} onChange={setTab}>
      {tab === "Dashboard" && <Dashboard />}
      {tab === "My courses" && <Courses />}
      {tab === "Profile" && <Profile />}
    </Portal>
  );
}

function Dashboard() {
  const { user } = useApp();
  const { data, loading, error } = useData(() => api.dashboard(user.id), [user.id]);
  if (!data) return <Status loading={loading} error={error} />;
  const bookings = data.bookings || [];
  const perCourse = Object.entries(bookings.reduce((all, b) => ({ ...all, [b.course.name]: (all[b.course.name] || 0) + 1 }), {}));

  return (
    <>
      <Reveal className="stats">
        <Stat icon="book" label="Live courses" value={data.totalActiveCourse} />
        <Stat icon="file" label="Removed courses" value={data.totalDeletedCourse} />
        <Stat icon="users" label="Enrolments" value={data.totalCoursePurchases} />
        <Stat icon="rupee" label="Earnings" value={data.totalPurchaseAmount} format={money} />
      </Reveal>
      <h2>Enrolments by course</h2>
      <Bars rows={perCourse} />
      <h2>Recent enrolments</h2>
      <Purchases bookings={bookings} />
    </>
  );
}

function Courses() {
  const { user, toast } = useApp();
  const { data, loading, error, reload } = useData(() => Promise.all([api.mentorCourses(user.id), api.categories()]), [user.id]);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  if (!data) return <Status loading={loading} error={error} />;
  const [courses, categories] = data;

  const create = async (values) => {
    await api.addCourse({
      ...values,
      mentorId: user.id,
      fee: values.type === "Free" ? 0 : values.fee || 0,
      discountInPercent: values.type === "Free" ? 0 : values.discountInPercent || 0,
    });
    toast("Course created. Add its sections next.");
    setCreating(false);
    reload();
  };

  const remove = async (course) => {
    if (!window.confirm(`Remove "${course.name}"?`)) return;
    try {
      await api.removeCourse(course.id);
      toast("Course removed");
      reload();
    } catch (problem) {
      toast(problem.message, "error");
    }
  };

  return (
    <>
      <div className="bar">
        <h2>{courses.length} live {courses.length === 1 ? "course" : "courses"}</h2>
        <button className="btn primary" onClick={() => setCreating(true)}>+ New course</button>
      </div>
      {courses.length === 0 && <Empty>You have not published a course yet.</Empty>}
      <div className="rows">
        {courses.map((course, i) => (
          <Reveal key={course.id} delay={i * 60}>
            <article className="card row">
              <Art course={course} />
              <div>
                <h3>{course.name}</h3>
                <p>{course.category?.name} · {plural(course.sections?.length || 0, "section")}</p>
                <Price course={course} />
              </div>
              <div className="actions">
                <a className="btn ghost" href={`#/course/${course.id}`}>View</a>
                <button className="btn ghost" onClick={() => setEditing(course.id)}>Lessons</button>
                <button className="btn danger" onClick={() => remove(course)}>Remove</button>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      {creating && (
        <Modal title="New course" onClose={() => setCreating(false)}>
          {categories.length === 0 ? (
            <p className="notice">There are no categories yet. An admin has to add one first.</p>
          ) : (
            <Form onSubmit={create} submit="Create course">
              <Field label="Course name" name="name" required wide />
              <Field label="Description" name="description" as="textarea" rows="3" maxLength={250} required wide />
              <Field label="Category" name="categoryId" as="select">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Field>
              <Field label="Type" name="type" as="select"><option>Paid</option><option>Free</option></Field>
              <Field label="Fee (₹)" name="fee" type="number" min="0" placeholder="999" />
              <Field label="Discount (%)" name="discountInPercent" type="number" min="0" max="90" placeholder="0" />
              <Field label="Prerequisite" name="prerequisite" maxLength={250} />
              <Field label="Note for students" name="authorCourseNote" maxLength={250} />
              <Field label="Thumbnail image" name="thumbnail" type="file" accept="image/*" required />
              <Field label="Course notes (PDF)" name="notesFileName" type="file" accept=".pdf" required />
            </Form>
          )}
        </Modal>
      )}

      {editing && <Curriculum courseId={editing} onClose={() => { setEditing(null); reload(); }} />}
    </>
  );
}

function Curriculum({ courseId, onClose }) {
  const { toast } = useApp();
  const { data: course, loading, error, reload } = useData(() => api.course(courseId, false), [courseId]);
  const sections = [...(course?.sections || [])].sort(bySrNo);

  const addSection = async (values) => {
    await api.addSection({ ...values, courseId, srNo: String(sections.length + 1) });
    toast("Section added");
    reload();
  };
  const addLesson = async (values) => {
    const section = sections.find((s) => s.id === Number(values.sectionId));
    await api.addTopic({ ...values, srNo: String(section.courseSectionTopics.length + 1) });
    toast("Lesson added");
    reload();
  };

  return (
    <Modal title={course ? `Lessons · ${course.name}` : "Lessons"} onClose={onClose}>
      <Status loading={loading} error={error} />
      {sections.map((s) => (
        <div key={s.id} className="outline">
          <b>{s.srNo}. {s.name}</b>
          <ul>{[...s.courseSectionTopics].sort(bySrNo).map((t) => <li key={t.id}>{t.name}</li>)}</ul>
        </div>
      ))}

      <h4>Add a section</h4>
      <Form onSubmit={addSection} submit="Add section" reset>
        <Field label="Title" name="name" required />
        <Field label="What it covers" name="description" maxLength={250} required />
      </Form>

      {sections.length > 0 && (
        <>
          <h4>Add a lesson</h4>
          <Form onSubmit={addLesson} submit="Add lesson" reset>
            <Field label="Section" name="sectionId" as="select">
              {sections.map((s) => <option key={s.id} value={s.id}>{s.srNo}. {s.name}</option>)}
            </Field>
            <Field label="Lesson title" name="name" required />
            <Field label="Short description" name="description" maxLength={250} required />
            <Field label="Video" name="video" type="file" accept="video/*" required />
          </Form>
        </>
      )}
    </Modal>
  );
}

function Profile() {
  const { user, toast } = useApp();
  const { data, loading, error, reload } = useData(() => api.user(user.id), [user.id]);
  if (!data) return <Status loading={loading} error={error} />;
  const detail = data.mentorDetail || {};

  const update = async (values) => {
    await api.updateProfile({ ...values, mentorId: user.id });
    toast("Profile saved");
    reload();
  };

  return (
    <div className="card panel">
      <p className="lead">Students see this on your course pages.</p>
      <Form key={detail.id || "new"} onSubmit={update} submit="Save profile">
        <Field label="Profession" name="profession" defaultValue={detail.profession} required />
        <Field label="Highest qualification" name="highestQualification" defaultValue={detail.highestQualification} required />
        <Field label="Experience (years)" name="experience" type="number" min="0" step="0.5" defaultValue={detail.experience} required />
        <Field label="Age" name="age" type="number" min="18" max="100" defaultValue={detail.age} required />
        <Field label="About you" name="bio" as="textarea" rows="3" maxLength={250} defaultValue={detail.bio} required wide />
        <Field label="Photo" name="profilePic" type="file" accept="image/*" required wide />
      </Form>
    </div>
  );
}
