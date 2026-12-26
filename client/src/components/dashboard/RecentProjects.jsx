import { Link } from "react-router-dom";
import { ArrowRight, FolderKanban } from "lucide-react";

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
    <Card className="h-full min-w-0">
      {/* Section Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-text-primary">
            Recent Projects
          </h2>

          <p className="mt-1 text-sm text-text-secondary">
            Track your project progress
          </p>
        </div>

        <Link
          to={ROUTES.PROJECTS}
          className="group flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 text-xs font-semibold text-primary-text motion-safe:transition-colors hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          View all
          <ArrowRight
            size={16}
            className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
          />
        </Link>
      </div>

      {/* Projects List */}
      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects found"
          description="Your recent projects will appear here."
        />
      ) : (
        <div className="space-y-4">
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
              <div
                key={project._id}
                className="group rounded-xl border border-border p-4 motion-safe:transition-all motion-safe:duration-300 hover:border-primary-text/30 hover:bg-primary/5 hover:shadow-sm"
              >
                {/* Project Information */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-text motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-110">
                    <FolderKanban size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-sm font-bold text-text-primary">
                      {project.name}
                    </h3>

                    <p className="mt-1 text-xs text-text-secondary group-hover:text-neutral-text">
                      {project.completedTasks}/{project.totalTasks} tasks
                      completed
                    </p>
                  </div>

                  <Badge variant={statusVariants[project.status]}>
                    <span className="capitalize">
                      {project.status.replaceAll("-", " ")}
                    </span>
                  </Badge>
                </div>

                {/* Progress Information */}
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-xs font-medium text-text-secondary group-hover:text-neutral-text">
                    Project Progress
                  </span>

                  <span
                    className={`text-sm font-bold ${
                      progress === 100 ? "text-success-text" : "text-primary-text"
                    }`}
                  >
                    {progress}%
                  </span>
                </div>

                {/* Progress Bar */}
                <div
                  role="progressbar"
                  aria-label={`${project.name} progress`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                  className="mt-2 h-2 overflow-hidden rounded-full bg-border"
                >
                  <div
                    className={`h-full rounded-full motion-safe:transition-all motion-safe:duration-500 ${
                      progress === 100
                        ? "bg-success-text"
                        : "bg-linear-to-r from-primary-text to-secondary-text"
                    }`}
                    style={{ width: `${progress}%` }}
                  />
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
