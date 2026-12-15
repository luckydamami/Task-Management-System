import { useDraggable } from "@dnd-kit/core";

import { GripVertical, CalendarDays, Eye, UserRound } from "lucide-react";

import Badge from "../ui/Badge.jsx";

import { TASK_PRIORITY_VARIANTS } from "../../constants/taskConstants.js";

import { formatTaskDate, isTaskOverdue } from "../../utils/taskUtils.js";

// Presentational component
export function TaskCardContent({
  task,
  members = [],
  onView,
  dragHandle,
  isOverlay = false,
}) {
  const assignee = members.find((member) => member.userId === task.assignedTo);

  const overdue = isTaskOverdue(task);

  return (
    <article
      className={`min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-4 ${
        isOverlay
          ? "cursor-grabbing shadow-xl ring-2 ring-primary"
          : "shadow-sm hover:shadow-md"
      }`}
    >
      {/* Priority and Drag Handle */}
      <div className="flex items-center justify-between gap-2">
        <Badge variant={TASK_PRIORITY_VARIANTS[task.priority]}>
          <span className="capitalize">{task.priority}</span>
        </Badge>

        {dragHandle}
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

        {!isOverlay && (
          <button
            type="button"
            aria-label={`View ${task.title}`}
            onClick={() => onView(task)}
            className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-primary"
          >
            <Eye size={17} />
          </button>
        )}
      </div>
    </article>
  );
}

// Draggable component
function KanbanTaskCard({ task, members = [], onView, disabled = false }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } =
    useDraggable({
      id: task._id,

      data: {
        type: "task",
        taskId: task._id,
        status: task.status,
        projectId: task.projectId,
      },

      disabled,
    });

  return (
    <div ref={setNodeRef} className={isDragging ? "opacity-30" : ""}>
      <TaskCardContent
        task={task}
        members={members}
        onView={onView}
        dragHandle={
          <button
            type="button"
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            disabled={disabled}
            aria-label={`Drag ${task.title}`}
            className="touch-none cursor-grab rounded-md p-1 text-slate-400 hover:bg-slate-100 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
          >
            <GripVertical size={18} />
          </button>
        }
      />
    </div>
  );
}

export default KanbanTaskCard;
