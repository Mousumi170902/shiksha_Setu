import { api } from "../api.js";
import { Reveal, Stat, Status, dateOf, money, useApp, useData } from "../ui.jsx";
import { CourseCard } from "./Home.jsx";

export default function Student() {
  const { user } = useApp();
  const { data, loading, error } = useData(() => api.myBookings(user.id), [user.id]);
  const bookings = data || [];

  return (
    <>
      <h1>My learning</h1>
      <p className="lead">Hello {user.firstName}. Pick up where you want to.</p>
      <Status loading={loading} error={error} />
      {data && (
        <>
          <Reveal className="stats">
            <Stat label="Courses enrolled" value={bookings.length} />
            <Stat label="Lessons available" value={bookings.reduce((sum, b) => sum + (b.course.sections || []).reduce((n, s) => n + s.courseSectionTopics.length, 0), 0)} />
            <Stat label="Spent" value={bookings.reduce((sum, b) => sum + Number(b.amount), 0)} format={money} />
          </Reveal>
          {bookings.length === 0 ? (
            <div className="notice">You have not enrolled yet. <a href="#/">Browse courses</a></div>
          ) : (
            <div className="grid">
              {bookings.map((booking, i) => (
                <Reveal key={booking.id} delay={(i % 3) * 90}>
                  <CourseCard course={booking.course} note={<span className="by">Enrolled {dateOf(booking.bookingTime)}</span>} />
                </Reveal>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
