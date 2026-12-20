import { Link, generatePath } from "react-router-dom";

import { FolderKanban, Pencil, Trash2, ArrowRight } from "lucide-react";

import Card from "../ui/Card.jsx";
import Badge from "../ui/Badge.jsx";

import { ROUTES } from "../../constants/routes.js";

import { PROJECT_STATUS_VARIANTS } from "../../constants/projectConstants.js";

function ProjectCard({ project, onEdit, onDelete }) {
  const isOwner = project.role === "owner";
  const canEdit = isOwner || project.role === "manager";
  const progress = project.totalTasks
    ? Math.min(
        100,
        Math.round((project.completedTasks / project.totalTasks) * 100),
      )
    : 0;

  return (
    <Card className="flex h-full flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="rounded-lg bg-indigo-50 p-3 text-primary">
          <FolderKanban size={22} />
        </div>

        <div className="flex items-center gap-1">
          {canEdit && (
            <button
              type="button"
              aria-label={`Edit ${project.name}`}
              onClick={() => onEdit(project)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-primary"
            >
              <Pencil size={17} />
            </button>
          )}

          {isOwner && (
            <button
              type="button"
              aria-label={`Delete ${project.name}`}
              onClick={() => onDelete(project)}
              className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-danger"
            >
              <Trash2 size={17} />
            </button>
          )}
        </div>
      </div>

      {/* Project Information */}
      <div className="flex-1">
        <h2 className="break-words text-lg font-semibold">{project.name}</h2>

        <p className="mt-2 line-clamp-2 text-sm text-slate-500">
          {project.description || "No description provided"}
        </p>
      </div>

      <div>
        <Badge variant={PROJECT_STATUS_VARIANTS[project.status]}>
          <span className="capitalize">
            {project.status.replaceAll("-", " ")}
          </span>
        </Badge>
      </div>

      {/* Progress */}
      <div>
        <div className="mb-2 flex justify-between text-xs text-slate-500">
          <span>Progress</span>
          <span>{progress}%</span>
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
            className={`h-full rounded-full ${
              progress === 100 ? "bg-success" : "bg-primary"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mt-2 text-xs text-slate-500">
          {project.completedTasks || 0}/{project.totalTasks || 0} tasks
          completed
        </p>
      </div>

      {/* Footer */}
      <div className="flex justify-end border-t border-slate-100 pt-4">
        <Link
          to={generatePath(ROUTES.PROJECT_DETAILS, {
            projectId: project._id,
          })}
          className="flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          View Project
          <ArrowRight size={16} />
        </Link>
      </div>
    </Card>
  );
}

export default ProjectCard;
