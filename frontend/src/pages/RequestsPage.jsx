// Admin-only page to review pending role-change requests. The admin sees the
// requests addressed to them and can Approve (which promotes the user) or
// Reject. This is the approval half of the workflow.
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Inbox, Check, X } from "lucide-react";

import { roleRequestService } from "../api/roleRequestService";
import Spinner from "../components/common/Spinner";
import Button from "../components/common/Button";

export default function RequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = () =>
    roleRequestService
      .getPending()
      .then(setRequests)
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const act = async (id, action) => {
    setBusyId(id);
    try {
      if (action === "approve") {
        await roleRequestService.approve(id);
        toast.success("Request approved — user promoted to admin");
      } else {
        await roleRequestService.reject(id);
        toast.success("Request rejected");
      }
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      toast.error(err.response?.data?.detail || "Action failed");
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner label="Loading requests..." />;

  if (requests.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-zinc-200 bg-white py-16 text-center dark:border-zinc-800 dark:bg-zinc-900">
        <Inbox className="text-zinc-300" size={36} />
        <p className="text-sm text-zinc-500">No pending role requests.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {requests.map((r) => (
        <div
          key={r.id}
          className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-soft dark:border-zinc-800 dark:bg-zinc-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="font-semibold text-zinc-900 dark:text-zinc-50">
              {r.requester_email}
            </p>
            <p className="text-sm text-zinc-500">
              Requesting promotion to{" "}
              <span className="font-medium capitalize">{r.requested_role}</span>
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => act(r.id, "reject")}
              disabled={busyId === r.id}
            >
              <X size={16} /> Reject
            </Button>
            <Button onClick={() => act(r.id, "approve")} disabled={busyId === r.id}>
              <Check size={16} /> Approve
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
