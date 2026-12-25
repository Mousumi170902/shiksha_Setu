import { useCallback, useEffect, useState } from "react";
import { DEMO, session } from "./api.js";
import { resetDemo } from "./demoServer.js";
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

  const page = () => {
    const [, section, id] = path.split("/");
    if (section === "course") return <Course id={Number(id)} key={id} />;
    if (section === "login" || section === "register") return <Auth mode={section} key={section} />;
    const guarded = { learning: ["Student", Student], teach: ["Mentor", Mentor], admin: ["Admin", Admin] }[section];
    if (guarded) {
      const [role, Page] = guarded;
      return user?.role === role ? <Page /> : <Auth mode="login" />;
    }
    return <Home />;
  };

  return (
    <AppContext.Provider value={{ user, signIn, signOut, toast }}>
      <div className="backdrop" aria-hidden="true"><i /><i /><i /></div>
      <header className="nav">
        <a className="brand" href="#/">
          <span className="cube" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>
          Shiksha Setu
        </a>
        <nav>
          <a href="#/" className={path === "/" ? "on" : ""}>Courses</a>
          {user && HOME_OF[user.role] && (
            <a href={`#${HOME_OF[user.role][0]}`} className={path === HOME_OF[user.role][0] ? "on" : ""}>{HOME_OF[user.role][1]}</a>
          )}
          {user ? (
            <button className="btn ghost" onClick={signOut} title={fullName(user)}>Log out</button>
          ) : (
            <a href="#/login" className="btn primary">Log in</a>
          )}
        </nav>
      </header>

      <main className="page" key={path}>{page()}</main>

      <footer className="foot">
        <span>Shiksha Setu · Online courses for students, mentors and admins</span>
        {DEMO && (
          <span>
            Demo mode: sample data, kept only in this browser.{" "}
            <button className="link" onClick={() => { resetDemo(); session.clear(); window.location.hash = "/"; window.location.reload(); }}>
              Reset demo
            </button>
          </span>
        )}
      </footer>

      <div className="toasts" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={`toast ${t.kind}`}>{t.message}</div>)}
      </div>
    </AppContext.Provider>
  );
}
