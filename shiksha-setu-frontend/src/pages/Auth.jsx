import { DEMO, api } from "../api.js";
import { Icon } from "../art.jsx";
import { photo } from "../photos.js";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "../demoServer.js";
import { Field, Form, go, useApp } from "../ui.jsx";

export default function Auth({ mode }) {
  const { signIn, toast } = useApp();
  const registering = mode === "register";

  const logIn = async (emailId, password) => {
    const result = await api.login(emailId, password);
    toast(`Welcome, ${result.user.firstName || result.user.emailId}`);
    signIn(result.user, result.jwtToken);
  };

  const register = async (values) => {
    await api.register({ ...values, pincode: Number(values.pincode) });
    toast("Account created. Log in to continue.");
    go("/login");
  };

  return (
    <div className="wrap">
      <section className="auth card">
        <aside>
          <img src={photo("study")} alt="" />
          <h2>Your classroom, wherever you are</h2>
          <ul>
            {["Short lessons grouped into sections", "Notes you can download", "One place for students and mentors"].map((line) => (
              <li key={line}><Icon name="check" size={18} /> {line}</li>
            ))}
          </ul>
        </aside>

        <div className="panel">
          <h1>{registering ? "Create your account" : "Welcome back"}</h1>
          <p className="lead">{registering ? "Join as a student or as a mentor." : "Log in to continue learning."}</p>

          {registering ? (
            <Form onSubmit={register} submit="Create account">
              <Field label="First name" name="firstName" required />
              <Field label="Last name" name="lastName" required />
              <Field label="Email" name="emailId" type="email" autoComplete="email" required wide />
              <Field label="Password" name="password" type="password" autoComplete="new-password" minLength={6} required />
              <Field label="I want to" name="role" as="select">
                <option value="Student">Learn (Student)</option>
                <option value="Mentor">Teach (Mentor)</option>
              </Field>
              <Field label="Phone" name="phoneNo" inputMode="numeric" pattern="[0-9]{10}" title="10 digits" required />
              <Field label="Pincode" name="pincode" inputMode="numeric" pattern="[0-9]{6}" title="6 digits" required />
              <Field label="Street" name="street" required />
              <Field label="City" name="city" required />
            </Form>
          ) : (
            <Form onSubmit={(v) => logIn(v.emailId, v.password)} submit="Log in">
              <Field label="Email" name="emailId" type="email" autoComplete="username" required wide />
              <Field label="Password" name="password" type="password" autoComplete="current-password" required wide />
            </Form>
          )}

          {DEMO && !registering && (
            <div className="demo-logins">
              <p>Try the demo with one click</p>
              <div>
                {DEMO_ACCOUNTS.map(([role, email]) => (
                  <button key={role} className="btn ghost" onClick={() => logIn(email, DEMO_PASSWORD).catch((e) => toast(e.message, "error"))}>
                    {role}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="switch">
            {registering ? <>Already registered? <a href="#/login">Log in</a></> : <>New here? <a href="#/register">Create an account</a></>}
          </p>
        </div>
      </section>
    </div>
  );
}
