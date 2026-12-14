import { Link, NavLink, Outlet } from "react-router-dom";

import { LayoutDashboard, FolderKanban, ListTodo } from "lucide-react";

import { ROUTES } from "../constants/routes.js";

const navigation = [
  {
    label: "Dashboard",
    path: ROUTES.DASHBOARD,
    icon: LayoutDashboard,
  },
  {
    label: "Projects",
    path: ROUTES.PROJECTS,
    icon: FolderKanban,
  },
  {
    label: "My Tasks",
    path: ROUTES.MY_TASKS,
    icon: ListTodo,
  },
];

function DashboardLayout() {
  return (
    <div className="min-h-screen bg-background md:flex">
      {/* Temporary Sidebar */}

      <aside className="border-b border-slate-200 bg-white p-4 md:min-h-screen md:w-64 md:shrink-0 md:border-r">
        <Link to={ROUTES.DASHBOARD} className="mb-8 flex items-center gap-3">
          <div className="rounded-lg bg-primary p-2 text-white">
            <LayoutDashboard size={22} />
          </div>

          <span className="text-xl font-bold">TaskFlow</span>
        </Link>

        <nav className="flex flex-wrap gap-2 md:flex-col">
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-indigo-50 text-primary"
                    : "text-slate-600 hover:bg-slate-100"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Page Content */}

      <main className="min-w-0 flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;
