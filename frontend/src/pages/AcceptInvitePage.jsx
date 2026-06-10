// Public page reached via an invite link (/accept-invite?token=...). Verifies
// the token, shows the company/role, asks for a password, then accepts (creates
// the account, joins the company, auto-logs-in).
import { useEffect, useState } from "react";
import { useNavigate, Navigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Lock, Building2, CheckCircle2 } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { invitationService } from "../api/invitationService";
import Button from "../components/common/Button";
import Spinner from "../components/common/Spinner";

export default function AcceptInvitePage() {
  const { acceptInvite, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const token = new URLSearchParams(window.location.search).get("token");
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setError("No invitation token provided.");
      setLoading(false);
      return;
    }
    invitationService
      .verify(token)
      .then(setInfo)
      .catch((err) => setError(err.response?.data?.detail || "Invalid or expired invitation"))
      .finally(() => setLoading(false));
  }, [token]);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const handleAccept = async () => {
    if (password.length < 6) return toast.error("Password must be at least 6 characters");
    if (password !== confirm) return toast.error("Passwords do not match");
    setSubmitting(true);
    try {
      await acceptInvite(token, password);
      toast.success("Welcome! Your account is ready.");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Could not accept invitation");
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-zinc-200 bg-white py-2.5 pl-9 pr-3 text-sm text-zinc-900 outline-none transition focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

  return (
    <div className="flex min-h-screen items-center justify-center bg-page p-6 dark:bg-zinc-950">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-soft dark:border-zinc-800 dark:bg-zinc-900">
        {loading ? (
          <Spinner label="Checking invitation..." />
        ) : error ? (
          <div className="text-center">
            <p className="text-sm text-red-500">{error}</p>
            <Link to="/login" className="mt-4 inline-block text-sm font-semibold text-accent-600 hover:underline">
              Back to sign in
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6 flex flex-col items-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent-50 text-accent-600 dark:bg-accent-700/20 dark:text-accent-400">
                <CheckCircle2 size={26} />
              </div>
              <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                You're invited!
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-500">
                <Building2 size={15} /> {info.company_name} ·{" "}
                <span className="capitalize">{info.role}</span>
              </p>
              <p className="mt-1 text-sm text-zinc-500">{info.email}</p>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Set a password</span>
                <div className="relative">
                  <Lock size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
                </div>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Confirm password</span>
                <div className="relative">
                  <Lock size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAccept()}
                    className={inputCls}
                  />
                </div>
              </label>
              <Button onClick={handleAccept} disabled={submitting} className="w-full">
                {submitting ? "Creating account..." : "Accept & Continue"}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
