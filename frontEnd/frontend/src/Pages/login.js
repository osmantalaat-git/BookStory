import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      const fallback = data?.role === "admin" ? "/admin" : "/";
      const redirect = location.state?.from || data?.redirect || fallback;
      navigate(redirect, { replace: true });
    } catch (error) {
      setErr(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto mt-32 max-w-md px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold">Login</h1>
      <form className="space-y-4" onSubmit={onSubmit}>
        <input
          className="w-full rounded border p-2"
          placeholder="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
          required
        />
        <input
          className="w-full rounded border p-2"
          placeholder="Password"
          name="password"
          type="password"
          value={form.password}
          onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
          required
        />
        {err && <p className="text-sm text-red-500">{err}</p>}
        <button disabled={loading} className="!w-full" type="submit">
          {loading ? "..." : "Login"}
        </button>
      </form>
      <p className="mt-4 text-sm text-gray-600">
        No account? <Link className="text-[#F86D72]" to="/signup">Sign up</Link>
      </p>
    </div>
  );
}

export default Login;
