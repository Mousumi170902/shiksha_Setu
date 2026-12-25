import { Empty, dateOf, fullName, money } from "../ui.jsx";

export const Tabs = ({ tabs, value, onChange }) => (
  <div className="tabs" role="tablist">
    {tabs.map((tab) => (
      <button key={tab} role="tab" aria-selected={value === tab} className={value === tab ? "on" : ""} onClick={() => onChange(tab)}>{tab}</button>
    ))}
  </div>
);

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
