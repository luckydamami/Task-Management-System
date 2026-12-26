import { useDraggable } from "@dnd-kit/core";

import {
  GripVertical,
  CalendarDays,
  Eye,
  UserRound,
  Lock,
  ArrowRightLeft,
} from "lucide-react";

import Badge from "../ui/Badge.jsx";
import Select from "../ui/Select.jsx";

import {
  TASK_PRIORITY_VARIANTS,
  getTaskStatusOptions,
} from "../../constants/taskConstants.js";

import { formatTaskDate, isTaskOverdue } from "../../utils/taskUtils.js";

// Generate avatar initials
const getInitials = (name) =>
  name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("") || "U";

// Priority accent colors
const priorityAccents = {
  low: "bg-slate-400",
  medium: "bg-info",
  high: "bg-warning",
  urgent: "bg-danger",
};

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
      className={`group relative min-w-0 overflow-hidden rounded-2xl border bg-surface ${
        isOverlay
          ? "pointer-events-none cursor-grabbing border-primary shadow-2xl ring-2 ring-primary/30"
          : "border-border shadow-sm transition-all duration-200 hover:border-primary/30 hover:shadow-md"
      }`}
    >
      {/* Priority Accent */}
      <div
        className={`absolute inset-y-0 left-0 w-1 ${
          priorityAccents[task.priority] || "bg-border"
        }`}
      />

      <div className="space-y-4 p-4 pl-5">
        {/* Priority and Drag Handle */}
        <div className="flex items-center justify-between gap-2">
          <Badge
            variant={TASK_PRIORITY_VARIANTS[task.priority] || "default"}
            dot
          >
            <span className="capitalize">{task.priority}</span>
          </Badge>

          {dragHandle}
        </div>

        {/* Task Information */}
        <div className="min-w-0">
          <h3 className="break-words text-sm font-bold leading-relaxed text-text-primary">
            {task.title}
          </h3>

          <p className="mt-2 line-clamp-2 break-words text-xs leading-relaxed text-text-secondary">
            {task.description || "No description provided."}
          </p>
        </div>

        {/* Due Date */}
        <div
          className={`flex flex-wrap items-center gap-2 rounded-lg p-2.5 text-xs ${
            overdue
              ? "bg-danger/5 font-medium text-danger"
              : "bg-background text-text-secondary"
          }`}
        >
          <CalendarDays size={15} className="shrink-0" />

          <span>{formatTaskDate(task.dueDate)}</span>

          {overdue && <Badge variant="danger">Overdue</Badge>}
        </div>

        {/* Assignee and View Action */}
        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {assignee ? (
              <>
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {getInitials(assignee.name)}
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] text-text-secondary">Assigned To</p>

                  <p
                    title={assignee.name}
                    className="truncate text-xs font-semibold text-text-primary"
                  >
                    {assignee.name}
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background text-text-secondary">
                  <UserRound size={17} />
                </div>

                <span className="text-xs text-text-secondary">Unassigned</span>
              </>
            )}
          </div>

          {!isOverlay && (
            <button
              type="button"
              title="View Task"
              aria-label={`View ${task.title}`}
              onClick={() => onView(task)}
              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/5 text-primary transition-colors duration-200 hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <Eye size={18} />
            </button>
          )}
        </div>

        {/* Accessible Status Control */}
        {!isOverlay && (
          <div className="space-y-2 border-t border-border pt-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-text-secondary">
              <ArrowRightLeft size={14} />
              Move To
            </div>

            <Select
              aria-label={`Move ${task.title} to status`}
              value={task.status}
              disabled={disabled}
              onChange={(event) => onMoveTask(task._id, event.target.value)}
            >
              {getTaskStatusOptions(task.status).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>

            {disabled && (
              <div className="flex items-center gap-2 rounded-lg bg-background p-2 text-[11px] text-text-secondary">
                <Lock size={13} className="shrink-0" />
                Status update restricted
              </div>
            )}
          </div>
        )}
      </div>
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
    <div
      ref={setNodeRef}
      className={`rounded-2xl transition-opacity duration-200 ${
        isDragging ? "opacity-30" : "opacity-100"
      }`}
    >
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
            title={disabled ? "Task movement restricted" : "Drag task"}
            aria-label={
              disabled ? "Task movement restricted" : `Drag ${task.title}`
            }
            className="flex size-11 shrink-0 touch-none cursor-grab items-center justify-center rounded-xl text-text-secondary transition-colors duration-200 hover:bg-primary/10 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50"
          >
            {disabled ? <Lock size={17} /> : <GripVertical size={20} />}
          </button>
        }
      />
    </div>
  );
}

export default KanbanTaskCard;
