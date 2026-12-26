// CC0 photos kept in public/photos (sources in public/photos/CREDITS.md).
import { iconFor } from "./art.jsx";

export const photo = (name) => `${import.meta.env.BASE_URL}photos/${name}.webp`;

const bySubject = { code: ["code", "desk"], globe: ["web", "screen"], database: ["database"], chart: ["data"], cloud: ["cloud"], book: ["books", "study"] };

/** A photo that suits the course's subject, for courses without their own thumbnail. */
export function coverPhoto(course) {
  const list = bySubject[iconFor(`${course.category?.name} ${course.name}`)];
  return photo(list[course.id % list.length]);
}
