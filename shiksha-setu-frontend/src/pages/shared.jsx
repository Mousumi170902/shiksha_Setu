import { Icon } from "../art.jsx";
import { Empty, dateOf, fullName, money, useApp } from "../ui.jsx";

/** The learning-portal layout: a side menu beside the page being managed. */
export function Portal({ title, items, value, onChange, children }) {
  const { user } = useApp();
  return (
    <div className="portal">
      <aside>
        <div className="who">
          <span className="avatar">{(user.firstName || user.emailId)[0]}</span>
          <div><b>{fullName(user)}</b><small>{user.role}</small></div>
        </div>
        <div className="menu" role="tablist">
          {items.map(([name, icon]) => (
            <button key={name} role="tab" aria-selected={value === name} className={value === name ? "on" : ""} onClick={() => onChange(name)}>
              <Icon name={icon} size={18} /> {name}
            </button>
          ))}
        </div>
      </aside>
      <section>
        <h1>{title}</h1>
        {children}
      </section>
    </div>
  );
}

export function Bars({ rows }) {
  if (!rows.length) return <Empty>Nothing to chart yet.</Empty>;
  const top = Math.max(...rows.map(([, value]) => value));
  return (
    <div className="card bars">
      {rows.map(([label, value], i) => (
        <div key={label}>
          <span>{label}</span>
          <i style={{ "--size": value / top, animationDelay: `${i * 90}ms` }} />
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}

export function Table({ head, rows }) {
  return (
    <div className="card table-wrap">
      <table>
        <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map(([key, ...cells]) => (
            <tr key={key}>{cells.map((cell, i) => <td key={i}>{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Only names, course, date and amount: the server also returns payment fields, which are never shown.
export function Purchases({ bookings }) {
  if (!bookings.length) return <Empty>No enrolments yet.</Empty>;
  return (
    <Table
      head={["Reference", "Student", "Course", "Date", "Amount"]}
      rows={bookings.map((b) => [b.id, b.bookingId, fullName(b.customer), b.course.name, dateOf(b.bookingTime), money(b.amount)])}
    />
  );
}
