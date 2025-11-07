import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useAuthStore } from "../stores/auth";
import Swal from "sweetalert2";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res?.status) {
      Toast.fire({ icon: "success", title: "Signed in successfully" });

      setTimeout(() => {
        const { userRole } = useAuthStore.getState();

        const path =
          userRole === "Lawyer"
            ? "/lawyer/dashboard"
            : userRole === "Law Firm"
            ? "/firm/dashboard"
            : userRole === "Super Admin"
            ? "/super-admin/dashboard"
            : "/login";

        navigate(path);
      }, 100);
    } else {
      Toast.fire({
        icon: "error",
        title: res?.message || "Login failed! Please check your credentials.",
      });
    }
  };

  return (
    <main className="min-h-screen bg-slate-700 flex items-center justify-center p-4">
      <section className="w-full max-w-md">
        <div className="bg-white/95 backdrop-blur rounded-xl shadow-lg border border-slate-200 p-8">
          <h1 className="text-center text-3xl font-bold text-slate-800 mb-8">
            Login
          </h1>
          <form onSubmit={onSubmit} className="grid gap-6">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              required
              className="w-full bg-transparent border-0 border-b border-slate-300 focus:border-b-2 focus:border-slate-600 outline-none px-0 py-2"
            />
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                className="w-full bg-transparent border-0 border-b border-slate-300 focus:border-b-2 focus:border-slate-600 outline-none px-0 py-2 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 top-1/2 -translate-y-1/2"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
            <div className="text-right">
              <a
                href="#"
                onClick={() => navigate("/forgot-password")}
                className="text-sm text-slate-600 hover:underline"
              >
                Forgot Password?
              </a>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 border border-slate-300 rounded-md px-4 py-2 bg-white hover:bg-slate-50 disabled:opacity-60"
            >
              <LogIn className="w-4 h-4" />
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
