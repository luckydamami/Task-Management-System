import { Link, generatePath } from "react-router-dom";

import {
  FolderKanban,
  Pencil,
  Trash2,
  ArrowRight,
  ShieldCheck,
  ListTodo,
} from "lucide-react";

import Card from "../ui/Card.jsx";
import Badge from "../ui/Badge.jsx";

import { ROUTES } from "../../constants/routes.js";

import { PROJECT_STATUS_VARIANTS } from "../../constants/projectConstants.js";

function ProjectCard({ project, onEdit, onDelete }) {
  const isOwner = project.role === "owner";
  const canEdit = isOwner || project.role === "manager";

  const totalTasks = project.totalTasks || 0;
  const completedTasks = project.completedTasks || 0;

  const progress = totalTasks
    ? Math.max(
        0,
        Math.min(100, Math.round((completedTasks / totalTasks) * 100)),
      )
    : 0;

  const isCompleted = progress === 100;

  return (
    <Card
      className="
        group relative flex h-full min-w-0 flex-col gap-5
        motion-safe:transition-all motion-safe:duration-300 ease-out
        hover:border-primary-text/30 hover:shadow-md
        motion-safe:hover:-translate-y-1
      "
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div
          className="
            flex size-13 items-center justify-center
            rounded-xl bg-primary/10 text-primary-text
            motion-safe:transition-transform motion-safe:duration-300
            motion-safe:group-hover:scale-110
            motion-safe:group-hover:-rotate-6
          "
        >
          <FolderKanban size={25} />
        </div>

        {/* Role-Based Actions */}
        <div className="flex items-center gap-1">
          {canEdit && (
            <button
              type="button"
              title="Edit project"
              aria-label={`Edit ${project.name}`}
              onClick={() => onEdit(project)}
              className="
                rounded-lg p-2.5 text-text-secondary
                motion-safe:transition-colors motion-safe:duration-200
                hover:bg-primary/10 hover:text-primary-text
                focus-visible:outline-2
                focus-visible:outline-focus-ring
              "
            >
              <Pencil size={17} />
            </button>
          )}

          {isOwner && (
            <button
              type="button"
              title="Delete project"
              aria-label={`Delete ${project.name}`}
              onClick={() => onDelete(project)}
              className="
                rounded-lg p-2.5 text-text-secondary
                motion-safe:transition-colors motion-safe:duration-200
                hover:bg-danger-bg hover:text-danger-text
                focus-visible:outline-2
                focus-visible:outline-danger-text
              "
            >
              <Trash2 size={17} />
            </button>
          )}
        </div>
      </div>

      {/* Project Information */}
      <div className="min-w-0 flex-1">
        <h2 className="break-words text-lg font-bold tracking-tight text-text-primary">
          {project.name}
        </h2>

        <p className="mt-2 line-clamp-2 break-words text-sm leading-relaxed text-text-secondary">
          {project.description || "No description provided"}
        </p>
      </div>

      {/* Status and Role */}
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant={PROJECT_STATUS_VARIANTS[project.status] || "default"}
          dot
        >
          <span className="capitalize">
            {project.status.replaceAll("-", " ")}
          </span>
        </Badge>

        {project.role && (
          <Badge variant="primary">
            <ShieldCheck size={13} />
            <span className="capitalize">{project.role}</span>
          </Badge>
        )}
      </div>

      {/* Project Progress */}
      <div className="rounded-xl border border-border bg-background p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-text-secondary">
            Project Progress
          </span>

          <span
            className={`text-sm font-bold tabular-nums ${
              isCompleted ? "text-success-text" : "text-primary-text"
            }`}
          >
            {progress}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label={`${project.name} progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="h-2 overflow-hidden rounded-full bg-border"
        >
          <div
            className={`h-full rounded-full motion-safe:transition-all motion-safe:duration-500 ${
              isCompleted
                ? "bg-success-text"
                : "bg-linear-to-r from-primary-text to-secondary-text"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex items-center gap-2 text-xs text-text-secondary">
          <ListTodo size={15} className="shrink-0" />

          <span>
            {completedTasks} of {totalTasks} tasks completed
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-border pt-4">
        <Link
          to={generatePath(ROUTES.PROJECT_DETAILS, {
            projectId: project._id,
          })}
          className="
            group/link flex w-full items-center
            justify-center gap-2 rounded-xl
            bg-primary/10 px-4 py-3
            text-sm font-semibold text-primary-text
            motion-safe:transition-colors motion-safe:duration-200
            hover:bg-primary hover:text-white
            focus-visible:outline-2
            focus-visible:outline-focus-ring
          "
        >
          View Project
          <ArrowRight
            size={17}
            className="motion-safe:transition-transform motion-safe:group-hover/link:translate-x-1"
          />
        </Link>
      </div>
    </Card>
  );
}

export default ProjectCard;
