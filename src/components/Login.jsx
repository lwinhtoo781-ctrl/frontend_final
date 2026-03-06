import { useContext, useState } from "react";
import UserContext from "../contexts/UserContext";

const API_URL = import.meta.env.VITE_API_URL;

export default function Login() {
  const { setToken, setUser } = useContext(UserContext);
  const [form, setForm] = useState({
    email: "admin@test.com",
    password: "admin123",
  });
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await fetch(`${API_URL}/api/user/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Login failed");
        return;
      }

      setToken(data.token);
      setUser(data.user);
      setMessage("Login successful");
    } catch (error) {
      setMessage("Cannot connect to server");
    }
  };

  return (
    <div className="card">
      <h2>Login</h2>
      <p>ADMIN: admin@test.com / admin123</p>
      <p>USER: user@test.com / user123</p>

      <form onSubmit={handleLogin} className="form">
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <button type="submit">Login</button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}