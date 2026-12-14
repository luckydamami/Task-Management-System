import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import Card from "../ui/Card.jsx";
import Badge from "../ui/Badge.jsx";
import EmptyState from "../ui/EmptyState.jsx";

import { ROUTES } from "../../constants/routes.js";

const statusVariants = {
  planning: "default",
  "in-progress": "info",
  completed: "success",
  "on-hold": "warning",
  archived: "default",
};

function RecentProjects({ projects = [] }) {
  return (
    <Card>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Recent Projects</h2>

          <p className="mt-1 text-sm text-slate-500">
            Track your project progress
          </p>
        </div>

        <Link
          to={ROUTES.PROJECTS}
          className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          View all
          <ArrowRight size={16} />
        </Link>
      </div>

      {projects.length === 0 ? (
        <EmptyState title="No projects found" />
      ) : (
        <div className="space-y-6">
          {projects.map((project) => {
            const progress = project.totalTasks
              ? Math.min(
                  100,
                  Math.round(
                    (project.completedTasks / project.totalTasks) * 100,
                  ),
                )
              : 0;

            return (
              <div key={project._id}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">{project.name}</h3>

                  <Badge variant={statusVariants[project.status]}>
                    {project.status.replaceAll("-", " ")}
                  </Badge>
                </div>

                <div
                  role="progressbar"
                  aria-label={`${project.name} progress`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                  className="h-2 overflow-hidden rounded-full bg-slate-100"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      progress === 100 ? "bg-success" : "bg-primary"
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="mt-2 flex justify-between text-xs text-slate-500">
                  <span>
                    {project.completedTasks}/{project.totalTasks} tasks
                    completed
                  </span>

                  <span className="font-medium">{progress}%</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

export default RecentProjects;
