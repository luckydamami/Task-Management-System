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
      <span className="hidden text-text-secondary sm:inline">Workspace</span>

      <ChevronRight size={15} className="hidden text-text-secondary sm:block" />

      {isProjectDetails && (
        <>
          <Link
            to={ROUTES.PROJECTS}
            className="text-text-secondary hover:text-primary-text focus-visible:outline-2 focus-visible:outline-focus-ring"
          >
            Projects
          </Link>

          <ChevronRight size={15} className="text-text-secondary" />
        </>
      )}

      <span aria-current="page" className="truncate font-medium text-text-primary">
        {currentPage}
      </span>
    </nav>
  );
}

export default Breadcrumbs;
