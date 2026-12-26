import { demoFile, demoRequest } from "./demoServer.js";

// "demo" builds run without a server: the same calls are answered in the browser.
export const DEMO = import.meta.env.MODE === "demo";

const KEY = "shiksha.session";

function expiry(token) {
  try {
    return JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).exp * 1000;
  } catch {
    return Date.now() + 30 * 60 * 1000;
  }
}

export const session = {
  get() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && saved.expires > Date.now()) return saved;
    } catch {
      /* nothing saved */
    }
    return null;
  },
  set(user, token) {
    const saved = { user, token, expires: expiry(token) };
    localStorage.setItem(KEY, JSON.stringify(saved));
    return saved;
  },
  clear: () => localStorage.removeItem(KEY),
};

async function request(method, path, { query, json, form } = {}) {
  if (DEMO) return demoRequest(method, path, { query, body: json || form });

  const headers = {};
  const current = session.get();
  if (current) headers.Authorization = `Bearer ${current.token}`;

  let body;
  if (json) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  }
  if (form) {
    body = new FormData();
    Object.entries(form).forEach(([key, value]) => value != null && body.append(key, value));
  }

  let response;
  try {
    response = await fetch(`/api${path}${query ? `?${new URLSearchParams(query)}` : ""}`, { method, headers, body });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }
  // the server no longer accepts this login, for example after it restarted
  if (response.status === 401 && current) {
    session.clear();
    window.location.hash = "/login";
    window.location.reload();
  }
  const data = await response.json().catch(() => null);
  if (!data) throw new Error(`Request failed (${response.status})`);
  return data;
}

/** For changes: throws the server's message when the request did not succeed. */
async function change(method, path, options) {
  const data = await request(method, path, options);
  if (!data.success) throw new Error(data.responseMessage || "Something went wrong");
  return data;
}

// The server answers "success: false" for an empty list, so lists only look at their array.
const list = (path, key, query) => request("GET", path, { query }).then((data) => data[key] || []);

export const api = {
  login: (emailId, password) => change("POST", "/user/login", { json: { emailId, password } }),
  register: (user) => change("POST", "/user/register", { json: user }),
  users: (role) => list("/user/fetch/role-wise", "users", { role }),
  user: (userId) => list("/user/fetch/user-id", "users", { userId }).then((users) => users[0]),
  updateProfile: (form) => change("PUT", "/user/mentor/detail/update", { form }),
  removeMentor: (mentorId) => change("DELETE", "/user/mentor/delete", { query: { mentorId } }),

  categories: () => list("/course/category/fetch/all", "categories"),
  addCategory: (category) => change("POST", "/course/category/add", { json: category }),
  updateCategory: (category) => change("PUT", "/course/category/update", { json: category }),
  removeCategory: (categoryId) => change("DELETE", "/course/category/delete", { query: { categoryId } }),

  courses: () => list("/course/fetch/status-wise", "courses", { status: "Active", videoShow: "No" }),
  course: (courseId, withVideos) =>
    change("GET", "/course/fetch/course-id", { query: { courseId, videoShow: withVideos ? "Yes" : "No" } }).then((d) => d.course),
  mentorCourses: (mentorId) => list("/course/fetch/mentor-wise", "courses", { mentorId, status: "Active", videoShow: "No" }),
  addCourse: (form) => change("POST", "/course/add", { form }).then((d) => d.course),
  addSection: (section) => change("POST", "/course/section/add", { json: section }),
  addTopic: (form) => change("POST", "/course/section/topic/add", { form }),
  removeCourse: (courseId) => change("DELETE", "/course/delete", { query: { courseId } }),
  dashboard: (mentorId) => change("GET", "/course/mentor/dashboard", { query: { mentorId } }),

  enrol: (booking) => change("POST", "/course/booking/add", { json: booking }),
  myBookings: (customerId) => list("/course/booking/fetch/customer-wise", "bookings", { customerId }),
  allBookings: () => list("/course/booking/fetch/all", "bookings"),
};

export const files = {
  image: (name) => (!name ? null : DEMO ? demoFile(name) : `/api/course/${name}`),
  photo: (name) => (!name ? null : DEMO ? demoFile(name) : `/api/user/${name}`),
  video: (name) => (!name || DEMO ? null : `/api/course/video/${name}`),
  notes: (name) => (!name || DEMO ? null : `/api/course/notes/${name}/download`),
};
