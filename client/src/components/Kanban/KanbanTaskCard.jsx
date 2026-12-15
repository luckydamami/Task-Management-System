import { GripVertical, CalendarDays, Eye, UserRound } from "lucide-react";

import Badge from "../ui/Badge.jsx";

import { TASK_PRIORITY_VARIANTS } from "../../constants/taskConstants.js";

import { formatTaskDate, isTaskOverdue } from "../../utils/taskUtils.js";

function KanbanTaskCard({ task, members = [], onView }) {
  const assignee = members.find((member) => member.userId === task.assignedTo);

  const overdue = isTaskOverdue(task);

  return (
    <article className="min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      {/* Priority and Drag Handle */}
      <div className="flex items-center justify-between gap-2">
        <Badge variant={TASK_PRIORITY_VARIANTS[task.priority]}>
          <span className="capitalize">{task.priority}</span>
        </Badge>

        {/* Drag functionality will be added in Step 9.3 */}
        <span
          className="text-slate-300"
          title="Drag and drop coming in Step 9.3"
        >
          <GripVertical size={18} />
        </span>
      </div>

      {/* Task Information */}
      <div>
        <h3 className="break-words text-sm font-semibold text-slate-900">
          {task.title}
        </h3>

        <p className="mt-2 line-clamp-2 break-words text-xs leading-relaxed text-slate-500">
          {task.description || "No description provided"}
        </p>
      </div>

      {/* Due Date */}
      <div
        className={`flex flex-wrap items-center gap-2 text-xs ${
          overdue ? "font-medium text-danger" : "text-slate-500"
        }`}
      >
        <CalendarDays size={15} />

        <span>{formatTaskDate(task.dueDate)}</span>

        {overdue && <Badge variant="danger">Overdue</Badge>}
      </div>

      {/* Assignee and View Details */}
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div className="flex min-w-0 items-center gap-2">
          {assignee ? (
            <>
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-primary">
                {assignee.name.charAt(0).toUpperCase()}
              </div>

              <span className="truncate text-xs text-slate-600">
                {assignee.name}
              </span>
            </>
          ) : (
            <>
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <UserRound size={15} />
              </div>

              <span className="text-xs text-slate-400">Unassigned</span>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label={`View ${task.title}`}
          onClick={() => onView(task)}
          className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-primary"
        >
          <Eye size={17} />
        </button>
      </div>
    </article>
  );
}

export default KanbanTaskCard;
