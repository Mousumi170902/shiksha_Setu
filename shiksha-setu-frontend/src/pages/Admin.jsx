import { useState } from "react";
import { api } from "../api.js";
import { Empty, Field, Form, Modal, Reveal, Stat, Status, fullName, money, useApp, useData } from "../ui.jsx";
import { Bars, Portal, Purchases, Table } from "./shared.jsx";

export default function Admin() {
  const [tab, setTab] = useState("Overview");
  const { toast } = useApp();
  const [editing, setEditing] = useState(null);
  const { data, loading, error, reload } = useData(
    () => Promise.all([api.courses(), api.categories(), api.users("Mentor"), api.users("Student"), api.allBookings()]),
    [],
  );

  const attempt = async (action, message) => {
    try {
      await action();
      toast(message);
      reload();
    } catch (problem) {
      toast(problem.message, "error");
    }
  };

  const saveCategory = async (values) => {
    if (editing.id) await api.updateCategory({ ...values, id: editing.id });
    else await api.addCategory(values);
    toast("Category saved");
    setEditing(null);
    reload();
  };

  if (!data) return <div className="wrap"><Status loading={loading} error={error} /></div>;
  const [courses, categories, mentors, students, bookings] = data;

  return (
    <Portal title="Admin" items={[["Overview", "home"], ["Categories", "tag"], ["Mentors", "cap"], ["Students", "users"], ["Enrolments", "list"]]} value={tab} onChange={setTab}>

      {tab === "Overview" && (
        <>
          <Reveal className="stats">
            <Stat icon="book" label="Courses" value={courses.length} />
            <Stat icon="cap" label="Mentors" value={mentors.length} />
            <Stat icon="users" label="Students" value={students.length} />
            <Stat icon="rupee" label="Sales" value={bookings.reduce((sum, b) => sum + Number(b.amount), 0)} format={money} />
          </Reveal>
          <h2>Courses per category</h2>
          <Bars rows={categories.map((c) => [c.name, courses.filter((course) => course.category?.id === c.id).length])} />
        </>
      )}

      {tab === "Categories" && (
        <>
          <div className="bar">
            <h2>{categories.length} {categories.length === 1 ? "category" : "categories"}</h2>
            <button className="btn primary" onClick={() => setEditing({})}>+ New category</button>
          </div>
          {categories.length === 0 ? <Empty>Add a category so mentors can publish courses.</Empty> : (
            <Table
              head={["Name", "Description", ""]}
              rows={categories.map((c) => [c.id, c.name, c.description,
                <div className="actions">
                  <button className="btn ghost" onClick={() => setEditing(c)}>Edit</button>
                  <button className="btn danger" onClick={() => window.confirm(`Remove "${c.name}" and all its courses?`) && attempt(() => api.removeCategory(c.id), "Category removed")}>Remove</button>
                </div>,
              ])}
            />
          )}
        </>
      )}

      {tab === "Mentors" && (mentors.length === 0 ? <Empty>No mentors yet.</Empty> : (
        <Table
          head={["Name", "Email", "Profession", ""]}
          rows={mentors.map((m) => [m.id, fullName(m), m.emailId, m.mentorDetail?.profession || "Not filled in",
            <button className="btn danger" onClick={() => window.confirm(`Remove ${fullName(m)} and all their courses?`) && attempt(() => api.removeMentor(m.id), "Mentor removed")}>Remove</button>,
          ])}
        />
      ))}

      {tab === "Students" && (students.length === 0 ? <Empty>No students yet.</Empty> : (
        <Table head={["Name", "Email", "City"]} rows={students.map((s) => [s.id, fullName(s), s.emailId, s.address?.city || ""])} />
      ))}

      {tab === "Enrolments" && <Purchases bookings={bookings} />}

      {editing && (
        <Modal title={editing.id ? "Edit category" : "New category"} onClose={() => setEditing(null)}>
          <Form onSubmit={saveCategory} submit="Save">
            <Field label="Name" name="name" defaultValue={editing.name} required wide />
            <Field label="Description" name="description" defaultValue={editing.description} maxLength={250} required wide />
          </Form>
        </Modal>
      )}
    </Portal>
  );
}
