// NAV_ITEMS drives the sidebar.
//   adminOnly -> Admin role only ; (no flag) -> everyone
// Role-change Requests and Reactivation Requests now live INSIDE Settings.
export const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", path: "/dashboard", icon: "LayoutDashboard" },
  { key: "employees", label: "Employees", path: "/employees", icon: "Users" },
  { key: "departments", label: "Departments", path: "/departments", icon: "Building2", adminOnly: true },
  { key: "attendance", label: "Attendance", path: "/attendance", icon: "CalendarCheck", adminOnly: true },
  { key: "members", label: "Members", path: "/members", icon: "UserCog", adminOnly: true },
  { key: "audit", label: "Audit Logs", path: "/audit-logs", icon: "ScrollText", adminOnly: true },
  { key: "settings", label: "Settings", path: "/settings", icon: "Settings" },
];

export const EMPLOYEE_STATUSES = ["Active", "Inactive", "On Leave"];
