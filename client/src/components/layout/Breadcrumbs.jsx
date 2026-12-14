import { Link, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";

import { ROUTES } from "../../constants/routes.js";

function Breadcrumbs() {
  const { pathname } = useLocation();

  const routeLabels = {
    [ROUTES.DASHBOARD]: "Dashboard",
    [ROUTES.PROJECTS]: "Projects",
    [ROUTES.MY_TASKS]: "My Tasks",
  };

  const isProjectDetails = pathname.startsWith("/projects/");

  const currentPage = isProjectDetails
    ? "Project Details"
    : routeLabels[pathname] || "Workspace";

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex min-w-0 items-center gap-2 text-sm"
    >
      <span className="hidden text-slate-500 sm:inline">Workspace</span>

      <ChevronRight size={15} className="hidden text-slate-400 sm:block" />

      {isProjectDetails && (
        <>
          <Link
            to={ROUTES.PROJECTS}
            className="text-slate-500 hover:text-primary"
          >
            Projects
          </Link>

          <ChevronRight size={15} className="text-slate-400" />
        </>
      )}

      <span aria-current="page" className="truncate font-medium text-slate-900">
        {currentPage}
      </span>
    </nav>
  );
}

export default Breadcrumbs;
