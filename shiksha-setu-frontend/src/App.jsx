import { useCallback, useEffect, useState } from "react";
import { DEMO, session } from "./api.js";
import { Icon } from "./art.jsx";
import { resetDemo } from "./demoServer.js";
import { ScrollBar, useScrolled } from "./motion.jsx";
import { AppContext, fullName, go } from "./ui.jsx";
import Home from "./pages/Home.jsx";
import Course from "./pages/Course.jsx";
import Auth from "./pages/Auth.jsx";
import Student from "./pages/Student.jsx";
import Mentor from "./pages/Mentor.jsx";
import Admin from "./pages/Admin.jsx";

export const HOME_OF = { Student: ["/learning", "My learning"], Mentor: ["/teach", "Teach"], Admin: ["/admin", "Admin"] };

const readPath = () => window.location.hash.slice(1) || "/";

export default function App() {
  const [path, setPath] = useState(readPath);
  const [user, setUser] = useState(() => session.get()?.user || null);
  const [toasts, setToasts] = useState([]);
  const [query, setQuery] = useState("");
  const scrolled = useScrolled();

  useEffect(() => {
    const onHash = () => {
      setPath(readPath());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const toast = useCallback((message, kind = "ok") => {
    const id = Math.random();
    setToasts((list) => [...list, { id, message, kind }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3800);
  }, []);

  const signIn = (account, token) => {
    session.set(account, token);
    setUser(account);
    go(HOME_OF[account.role]?.[0] || "/");
  };
  const signOut = () => {
    session.clear();
    setUser(null);
    go("/");
  };

  const search = (event) => {
    event.preventDefault();
    go("/");
    setTimeout(() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }), 250);
  };

  const page = () => {
    const [, section, id] = path.split("/");
    if (section === "course") return <Course id={Number(id)} key={id} />;
    if (section === "login" || section === "register") return <Auth mode={section} key={section} />;
    const guarded = { learning: ["Student", Student], teach: ["Mentor", Mentor], admin: ["Admin", Admin] }[section];
    if (guarded) {
      const [role, Page] = guarded;
      return user?.role === role ? <Page /> : <Auth mode="login" />;
    }
    return <Home query={query} setQuery={setQuery} />;
  };

  return (
    <AppContext.Provider value={{ user, signIn, signOut, toast }}>
      {DEMO && (
        <div className="ribbon">
          Demo mode: sample data, kept only in this browser.
          <button className="link" onClick={() => { resetDemo(); session.clear(); window.location.hash = "/"; window.location.reload(); }}>
            Reset demo
          </button>
        </div>
      )}
      <ScrollBar />
      <header className={`nav ${scrolled ? "float" : ""}`}>
        <a className="brand" href="#/">
          <span className="logo"><Icon name="cap" size={22} /></span>
          <span>Shiksha <b>Setu</b></span>
        </a>
        <form className="search" role="search" onSubmit={search}>
          <Icon name="search" size={18} />
          <input type="search" placeholder="What do you want to learn?" aria-label="Search courses" value={query} onChange={(e) => setQuery(e.target.value)} />
        </form>
        <nav>
          <a href="#/" className={path === "/" ? "on" : ""}>Courses</a>
          {user && HOME_OF[user.role] && (
            <a href={`#${HOME_OF[user.role][0]}`} className={path === HOME_OF[user.role][0] ? "on" : ""}>{HOME_OF[user.role][1]}</a>
          )}
          {!user && <a href="#/register" className="btn ghost signup">Sign up</a>}
          {user ? (
            <>
              <span className="avatar" title={`${fullName(user)} · ${user.role}`}>{(user.firstName || user.emailId)[0]}</span>
              <button className="btn ghost" onClick={signOut}>Log out</button>
            </>
          ) : (
            <a href="#/login" className="btn primary">Log in</a>
          )}
        </nav>
      </header>

      <main key={path}>{page()}</main>

      <footer className="foot">
        <div className="wrap">
          <div>
            <a className="brand" href="#/"><span className="logo"><Icon name="cap" size={20} /></span><span>Shiksha <b>Setu</b></span></a>
            <p>Courses with sections and video lessons for students, mentors and admins.</p>
          </div>
          <div><h4>Learn</h4><a href="#/">All courses</a><a href="#/learning">My learning</a></div>
          <div><h4>Teach</h4><a href="#/register">Become a mentor</a><a href="#/teach">Mentor studio</a></div>
          <div><h4>Account</h4><a href="#/login">Sign in</a><a href="#/register">Register</a></div>
        </div>
      </footer>

      <div className="toasts" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={`toast ${t.kind}`}>{t.message}</div>)}
      </div>
    </AppContext.Provider>
  );
}
