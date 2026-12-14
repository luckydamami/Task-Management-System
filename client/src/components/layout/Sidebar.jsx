import { Link, NavLink } from "react-router-dom";
import { useSelector } from "react-redux";

import { LayoutDashboard, FolderKanban, ListTodo, X } from "lucide-react";

import { ROUTES } from "../../constants/routes.js";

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

function Sidebar({ isOpen, onClose }) {
  const user = useSelector((state) => state.auth.user);

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-64 flex-col
          border-r border-slate-200 bg-white
          transition-transform duration-300
          lg:translate-x-0 lg:visible
          ${isOpen ? "translate-x-0 visible" : "-translate-x-full invisible"}
        `}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <Link
            to={ROUTES.DASHBOARD}
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <div className="rounded-lg bg-primary p-2 text-white">
              <LayoutDashboard size={22} />
            </div>

            <span className="text-xl font-bold">TaskFlow</span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <div className="space-y-1">
            {navigation.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3
                  text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-indigo-50 text-primary"
                      : "text-slate-600 hover:bg-slate-100"
                  }`
                }
              >
                <Icon size={20} />
                {label}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-primary">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user?.name || "TaskFlow User"}
              </p>

              <p className="text-xs text-slate-500">My workspace</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
