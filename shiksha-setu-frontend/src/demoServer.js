// A stand-in for the Spring Boot backend: same paths, same response shapes, kept in localStorage.
// All names and courses below are made up.
const STORE = "shiksha.demo.v1";
export const DEMO_PASSWORD = "demo123";
export const DEMO_ACCOUNTS = [
  ["Student", "student@demo.shiksha"],
  ["Mentor", "mentor@demo.shiksha"],
  ["Admin", "admin@demo.shiksha"],
];

const DAY = 86400000;

function seed() {
  const address = { street: "MG Road", city: "Pune", pincode: 411001 };
  const person = (id, firstName, lastName, emailId, role, extra = {}) => ({
    id, firstName, lastName, emailId, role, phoneNo: "9000000000", address, mentorDetail: null, amount: 0, status: "Active", ...extra,
  });
  const profile = (bio, highestQualification, profession, experience) => ({ bio, highestQualification, profession, experience, age: 30, profilePic: null });

  const users = [
    person(1, "Asha", "Rao", "admin@demo.shiksha", "Admin"),
    person(2, "Kabir", "Mehta", "mentor@demo.shiksha", "Mentor", { mentorDetail: profile("Backend developer who teaches by building.", "B.Tech", "Software Engineer", 6) }),
    person(3, "Nisha", "Iyer", "nisha@demo.shiksha", "Mentor", { mentorDetail: profile("Analyst turned trainer.", "M.Sc", "Data Analyst", 4) }),
    person(4, "Riya", "Sharma", "student@demo.shiksha", "Student"),
    person(5, "Dev", "Patel", "dev@demo.shiksha", "Student"),
  ];
  const categories = [
    ["Java and Spring", "Server-side programming with Java"],
    ["Web Development", "Building for the browser"],
    ["Databases", "Storing and querying data"],
    ["Data Skills", "Working with data"],
  ].map(([name, description], i) => ({ id: i + 1, name, description, status: "Active" }));

  let sectionId = 0;
  let topicId = 0;
  const course = (id, mentorId, categoryId, name, description, type, fee, discountInPercent, prerequisite, outline) => ({
    id, mentorId, categoryId, name, description, type, fee, discountInPercent, prerequisite,
    authorCourseNote: "Practise each lesson before moving on.", specialNote: "",
    addedDateTime: String(Date.now() - (40 - id) * DAY), notesFileName: `notes-${id}`, thumbnail: null, status: "Active",
    sections: outline.map(([title, topics], s) => ({
      id: ++sectionId, srNo: String(s + 1), name: title, description: `${title} for this course`,
      courseSectionTopics: topics.map((topic, t) => ({ id: ++topicId, srNo: String(t + 1), name: topic, description: topic, videoFileName: `video-${topicId}` })),
    })),
  });

  const courses = [
    course(1, 2, 1, "Spring Boot REST APIs", "Design and build REST APIs with Spring Boot, from the first endpoint to validation and errors.", "Paid", 1999, 25, "Core Java",
      [["Getting started", ["What a REST API is", "Your first controller", "Returning JSON"]], ["Working with data", ["Entities and repositories", "Relationships", "Pagination"]], ["Securing the API", ["Passwords and hashing", "JWT login"]]]),
    course(2, 2, 1, "Java for Beginners", "Variables to collections, with small programs after every lesson.", "Free", 0, 0, "None",
      [["Basics", ["Setting up the JDK", "Variables and types", "Loops"]], ["Objects", ["Classes", "Interfaces", "Collections"]]]),
    course(3, 2, 2, "React from Zero", "Components, state and data fetching by building a small app.", "Paid", 1499, 10, "HTML, CSS and JavaScript",
      [["Components", ["JSX", "Props", "State"]], ["Talking to a server", ["Effects", "Forms", "Errors"]]]),
    course(4, 3, 3, "SQL that answers questions", "Joins, grouping and window functions on everyday datasets.", "Paid", 999, 0, "None",
      [["Queries", ["SELECT and WHERE", "Joins", "GROUP BY"]], ["Going further", ["Subqueries", "Window functions"]]]),
    course(5, 3, 4, "Dashboards with Power BI", "Turn a spreadsheet into a report people can read.", "Paid", 1299, 20, "Spreadsheet basics",
      [["Data model", ["Importing data", "Relationships"]], ["Visuals", ["Choosing a chart", "Filters", "Publishing"]]]),
    course(6, 3, 2, "Git in one weekend", "Commits, branches and pull requests without the fear.", "Free", 0, 0, "None",
      [["Daily Git", ["Commit", "Branch", "Merge"]], ["Working together", ["Remotes", "Pull requests"]]]),
  ];

  const bookings = [[4, 1, 6], [5, 1, 4], [5, 4, 2], [4, 6, 1]].map(([customerId, courseId, daysAgo], i) => {
    const bought = courses.find((c) => c.id === courseId);
    const amount = bought.type === "Free" ? 0 : Math.round((bought.fee * (100 - bought.discountInPercent)) / 100);
    return { id: i + 1, bookingId: `DEMO-${1001 + i}`, bookingTime: String(Date.now() - daysAgo * DAY), customerId, courseId, amount, status: "Confirmed" };
  });

  return { users, categories, courses, bookings, files: {}, passwords: {} };
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved?.users) return saved;
  } catch {
    /* start again */
  }
  return seed();
}
const save = (db) => localStorage.setItem(STORE, JSON.stringify(db));
export const resetDemo = () => localStorage.removeItem(STORE);
export const demoFile = (name) => load().files[name] || null;

const nextId = (rows) => rows.reduce((max, row) => Math.max(max, row.id), 0) + 1;
const ok = (extra = {}, responseMessage = "Done") => ({ success: true, responseMessage, ...extra });
const fail = (responseMessage) => ({ success: false, responseMessage });

async function hash(text) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Keeps small images so they show up again; other files are only remembered by name. */
function keep(db, file, prefix) {
  if (!file) return Promise.resolve(null);
  const name = `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e4)}`;
  if (!file.type?.startsWith("image/") || file.size > 300000) return Promise.resolve(name);
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      db.files[name] = reader.result;
      resolve(name);
    };
    reader.onerror = () => resolve(name);
    reader.readAsDataURL(file);
  });
}

function fullCourse(db, course, withVideos) {
  const { mentorId, categoryId, ...rest } = course;
  return {
    ...rest,
    mentor: db.users.find((u) => u.id === mentorId),
    category: db.categories.find((c) => c.id === categoryId),
    sections: course.sections.map((s) => ({
      ...s,
      courseSectionTopics: s.courseSectionTopics.map((t) => ({ ...t, videoFileName: withVideos ? t.videoFileName : "" })),
    })),
  };
}
const fullBooking = (db, booking) => ({
  ...booking,
  course: fullCourse(db, db.courses.find((c) => c.id === booking.courseId)),
  customer: db.users.find((u) => u.id === booking.customerId),
});

const routes = {
  "POST /user/login": async (db, _q, body) => {
    const user = db.users.find((u) => u.emailId.toLowerCase() === body.emailId.trim().toLowerCase() && u.status === "Active");
    const expected = user && (db.passwords[user.id] || (await hash(DEMO_PASSWORD)));
    if (!user || expected !== (await hash(body.password))) return fail("Invalid email or password.");
    return ok({ user, jwtToken: "demo-session" }, "Logged in");
  },
  "POST /user/register": async (db, _q, body) => {
    if (db.users.some((u) => u.emailId.toLowerCase() === body.emailId.toLowerCase() && u.status === "Active")) {
      return fail("This email is already registered.");
    }
    const { password, street, city, pincode, ...fields } = body;
    const user = { ...fields, id: nextId(db.users), address: { street, city, pincode }, mentorDetail: null, amount: 0, status: "Active" };
    db.users.push(user);
    db.passwords[user.id] = await hash(password);
    return ok({}, "User registered");
  },
  "GET /user/fetch/role-wise": (db, q) => ok({ users: db.users.filter((u) => u.role === q.role && u.status === "Active") }),
  "GET /user/fetch/user-id": (db, q) => ok({ users: db.users.filter((u) => u.id === Number(q.userId)) }),
  "PUT /user/mentor/detail/update": async (db, _q, body) => {
    const mentor = db.users.find((u) => u.id === Number(body.mentorId) && u.role === "Mentor");
    if (!mentor) return fail("Mentor not found");
    mentor.mentorDetail = {
      bio: body.bio, highestQualification: body.highestQualification, profession: body.profession,
      experience: Number(body.experience), age: Number(body.age), profilePic: await keep(db, body.profilePic, "photo"),
    };
    return ok({}, "Profile updated");
  },
  "DELETE /user/mentor/delete": (db, q) => {
    const mentor = db.users.find((u) => u.id === Number(q.mentorId));
    if (!mentor) return fail("Mentor not found");
    mentor.status = "Deactivated";
    db.courses.filter((c) => c.mentorId === mentor.id).forEach((c) => (c.status = "Deactivated"));
    return ok({}, "Mentor and their courses removed");
  },

  "GET /course/category/fetch/all": (db) => ok({ categories: db.categories.filter((c) => c.status === "Active") }),
  "POST /course/category/add": (db, _q, body) => {
    db.categories.push({ ...body, id: nextId(db.categories), status: "Active" });
    return ok({}, "Category added");
  },
  "PUT /course/category/update": (db, _q, body) => {
    Object.assign(db.categories.find((c) => c.id === body.id), body, { status: "Active" });
    return ok({}, "Category updated");
  },
  "DELETE /course/category/delete": (db, q) => {
    db.categories.find((c) => c.id === Number(q.categoryId)).status = "Deactivated";
    db.courses.filter((c) => c.categoryId === Number(q.categoryId)).forEach((c) => (c.status = "Deactivated"));
    return ok({}, "Category and its courses removed");
  },

  "GET /course/fetch/status-wise": (db, q) =>
    ok({ courses: db.courses.filter((c) => c.status === q.status).map((c) => fullCourse(db, c)).reverse() }),
  "GET /course/fetch/course-id": (db, q) => {
    const course = db.courses.find((c) => c.id === Number(q.courseId));
    return course ? ok({ course: fullCourse(db, course, q.videoShow === "Yes") }) : fail("Course not found");
  },
  "GET /course/fetch/mentor-wise": (db, q) =>
    ok({ courses: db.courses.filter((c) => c.mentorId === Number(q.mentorId) && c.status === q.status).map((c) => fullCourse(db, c)).reverse() }),
  "POST /course/add": async (db, _q, body) => {
    const course = {
      id: nextId(db.courses), mentorId: Number(body.mentorId), categoryId: Number(body.categoryId), name: body.name,
      description: body.description, type: body.type, fee: Number(body.fee), discountInPercent: Number(body.discountInPercent),
      prerequisite: body.prerequisite, authorCourseNote: body.authorCourseNote, specialNote: body.specialNote,
      addedDateTime: String(Date.now()), thumbnail: await keep(db, body.thumbnail, "thumb"),
      notesFileName: await keep(db, body.notesFileName, "notes"), status: "Active", sections: [],
    };
    db.courses.push(course);
    return ok({ course: fullCourse(db, course) }, "Course created");
  },
  "POST /course/section/add": (db, _q, body) => {
    const course = db.courses.find((c) => c.id === Number(body.courseId));
    const id = nextId(db.courses.flatMap((c) => c.sections));
    course.sections.push({ id, srNo: body.srNo, name: body.name, description: body.description, courseSectionTopics: [] });
    return ok({ course: fullCourse(db, course) }, "Section added");
  },
  "POST /course/section/topic/add": async (db, _q, body) => {
    const sections = db.courses.flatMap((c) => c.sections);
    const section = sections.find((s) => s.id === Number(body.sectionId));
    const id = nextId(sections.flatMap((s) => s.courseSectionTopics));
    section.courseSectionTopics.push({ id, srNo: body.srNo, name: body.name, description: body.description, videoFileName: await keep(db, body.video, "video") });
    return ok({}, "Lesson added");
  },
  "DELETE /course/delete": (db, q) => {
    db.courses.find((c) => c.id === Number(q.courseId)).status = "Deactivated";
    return ok({}, "Course removed");
  },
  "GET /course/mentor/dashboard": (db, q) => {
    const mine = db.courses.filter((c) => c.mentorId === Number(q.mentorId));
    const bookings = db.bookings.filter((b) => mine.some((c) => c.id === b.courseId)).map((b) => fullBooking(db, b)).reverse();
    return ok({
      totalActiveCourse: mine.filter((c) => c.status === "Active").length,
      totalDeletedCourse: mine.filter((c) => c.status !== "Active").length,
      totalCoursePurchases: bookings.length,
      totalPurchaseAmount: bookings.reduce((sum, b) => sum + b.amount, 0),
      bookings,
    });
  },

  "POST /course/booking/add": (db, _q, body) => {
    if (db.bookings.some((b) => b.courseId === body.courseId && b.customerId === body.customerId)) {
      return fail("Course already purchased");
    }
    const id = nextId(db.bookings);
    db.bookings.push({ id, bookingId: `DEMO-${1000 + id}`, bookingTime: String(Date.now()), customerId: body.customerId, courseId: body.courseId, amount: body.amount, status: "Confirmed" });
    return ok({}, "Enrolled");
  },
  "GET /course/booking/fetch/customer-wise": (db, q) =>
    ok({ bookings: db.bookings.filter((b) => b.customerId === Number(q.customerId)).map((b) => fullBooking(db, b)).reverse() }),
  "GET /course/booking/fetch/all": (db) => ok({ bookings: db.bookings.map((b) => fullBooking(db, b)).reverse() }),
};

export async function demoRequest(method, path, { query = {}, body } = {}) {
  const route = routes[`${method} ${path}`];
  if (!route) return fail("Not available in the demo");
  const db = load();
  const result = await route(db, query, body);
  if (method !== "GET") save(db);
  await new Promise((resolve) => setTimeout(resolve, 180)); // feels like a network call
  return structuredClone(result);
}
