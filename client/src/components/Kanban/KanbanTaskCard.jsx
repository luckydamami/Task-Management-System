import { useDraggable } from "@dnd-kit/core";

import { GripVertical, CalendarDays, Eye, UserRound, Lock } from "lucide-react";

import Badge from "../ui/Badge.jsx";

import {
  TASK_PRIORITY_VARIANTS,
  getTaskStatusOptions,
} from "../../constants/taskConstants.js";

import { formatTaskDate, isTaskOverdue } from "../../utils/taskUtils.js";

// Presentational component
export function TaskCardContent({
  task,
  members = [],
  onView,
  dragHandle,
  onMoveTask,
  disabled = false,
  isOverlay = false,
}) {
  const assignee = members.find((member) => member.userId === task.assignedTo);

  const overdue = isTaskOverdue(task);

  return (
    <article
      className={`min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 ${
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

      {/* Assignee */}
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div className="flex min-w-0 items-center gap-2">
          {assignee ? (
            <>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-primary">
                {assignee.name.charAt(0).toUpperCase()}
              </div>

              <span className="truncate text-xs text-slate-600">
                {assignee.name}
              </span>
            </>
          ) : (
            <>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400">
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
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-primary"
          >
            <Eye size={17} />
          </button>
        )}
      </div>

      {/* Accessible status control */}
      {!isOverlay && (
        <div className="border-t border-slate-100 pt-3">
          <label
            htmlFor={`move-${task._id}`}
            className="mb-1.5 block text-xs font-medium text-slate-500"
          >
            Move To
          </label>

          <select
            id={`move-${task._id}`}
            value={task.status}
            disabled={disabled}
            onChange={(event) => onMoveTask(task._id, event.target.value)}
            className="min-h-11 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs outline-none focus:border-primary focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60"
          >
            {getTaskStatusOptions(task.status).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {disabled && (
            <div className="mt-2 flex items-center gap-1 text-xs text-slate-400">
              <Lock size={12} />
              Status update restricted
            </div>
          )}
        </div>
      )}
    </article>
  );
}

// Draggable component
function KanbanTaskCard({
  task,
  members = [],
  onView,
  onMoveTask,
  disabled = false,
}) {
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
        onMoveTask={onMoveTask}
        disabled={disabled}
        dragHandle={
          <button
            type="button"
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            disabled={disabled}
            aria-label={
              disabled ? "Task movement restricted" : `Drag ${task.title}`
            }
            className="flex h-11 w-11 shrink-0 touch-none cursor-grab items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50"
          >
            {disabled ? <Lock size={17} /> : <GripVertical size={18} />}
          </button>
        }
      />
    </div>
  );
}

export default KanbanTaskCard;
