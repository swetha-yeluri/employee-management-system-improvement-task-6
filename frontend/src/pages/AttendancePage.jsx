// Attendance overview derived from employee status. Admins get a CSV report
// download; the button is gated on the admin role (and the route itself is
// admin-only) so a User role can neither see nor trigger the download.
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Download } from "lucide-react";

import { employeeService } from "../api/employeeService";
import { reportService } from "../api/reportService";
import { useAuth } from "../context/AuthContext";

import Spinner from "../components/common/Spinner";
import Button from "../components/common/Button";
import StatusBadge from "../components/employees/StatusBadge";

export default function AttendancePage() {
  const { isAdmin } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    employeeService
      .getAll()
      .then(setEmployees)
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await reportService.downloadAttendanceReport();
      toast.success("Report downloaded");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Download failed");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <Spinner label="Loading attendance..." />;

  const present = employees.filter((e) => e.status === "Active").length;
  const rate = employees.length
    ? Math.round((present / employees.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1 rounded-2xl border border-zinc-200 bg-white p-6 shadow-soft dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-500">Today's attendance rate</p>
          <p className="mt-1 font-display text-4xl text-zinc-900 dark:text-zinc-50">
            {rate}%
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-accent-600 transition-all"
              style={{ width: `${rate}%` }}
            />
          </div>
        </div>

        {/* Admin-only report download */}
        {isAdmin && (
          <Button onClick={handleDownload} disabled={downloading}>
            <Download size={17} />
            {downloading ? "Preparing..." : "Download Report (CSV)"}
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-soft dark:border-zinc-800 dark:bg-zinc-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/60">
            <tr>
              <th className="px-5 py-3">Employee</th>
              <th className="px-5 py-3">Department</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {employees.map((emp) => (
              <tr key={emp.id}>
                <td className="px-5 py-3 font-medium text-zinc-800 dark:text-zinc-100">
                  {emp.name}
                </td>
                <td className="px-5 py-3 text-zinc-500">
                  {emp.department?.name || "—"}
                </td>
                <td className="px-5 py-3">
                  <StatusBadge status={emp.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
