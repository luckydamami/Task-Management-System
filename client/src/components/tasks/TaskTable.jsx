import {
  Pencil,
  Trash2,
  CalendarDays,
  Eye,
  UserPlus,
  UserRound,
  ListTodo,
} from "lucide-react";

import Badge from "../ui/Badge.jsx";
import Select from "../ui/Select.jsx";

import {
  TASK_STATUS,
  getTaskStatusOptions,
  TASK_PRIORITY_VARIANTS,
} from "../../constants/taskConstants.js";

const formatDate = (date) => {
  if (!date) return "No due date";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

const getInitials = (name) =>
  name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("") || "U";

// Task Identity
function TaskIdentity({ task }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <ListTodo size={21} />
      </div>

      <div className="min-w-0">
        <p className="break-words font-semibold text-text-primary">
          {task.title}
        </p>

        <p className="mt-1 line-clamp-2 text-xs text-text-secondary">
          {task.description || "No description"}
        </p>
      </div>
    </div>
  );
}

// Task Status
function TaskStatus({ task, readOnly, canChangeStatus, onStatusChange }) {
  return (
    <Select
      aria-label={`Status of ${task.title}`}
      value={task.status}
      disabled={readOnly || !canChangeStatus(task)}
      onChange={(event) => onStatusChange(task, event.target.value)}
    >
      {getTaskStatusOptions(task.status).map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </Select>
  );
}

// Task Priority
function TaskPriority({ task }) {
  return (
    <Badge variant={TASK_PRIORITY_VARIANTS[task.priority] || "default"} dot>
      <span className="capitalize">{task.priority}</span>
    </Badge>
  );
}

// Task Assignee
function TaskAssignee({ assignee }) {
  if (!assignee) {
    return (
      <div className="flex items-center gap-2 text-xs text-text-secondary">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background">
          <UserRound size={16} />
        </div>
        Unassigned
      </div>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
        {getInitials(assignee.name)}
      </div>

      <span className="break-words text-sm font-medium text-text-primary">
        {assignee.name}
      </span>
    </div>
  );
}

// Task Due Date
function TaskDueDate({ task }) {
  const today = new Date();

  const todayDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const isOverdue =
    task.dueDate &&
    task.status !== TASK_STATUS.COMPLETED &&
    task.dueDate.slice(0, 10) < todayDate;

  return (
    <div>
      <div
        className={`flex items-center gap-2 whitespace-nowrap text-xs ${
          isOverdue ? "font-semibold text-danger" : "text-text-secondary"
        }`}
      >
        <CalendarDays size={15} />
        {formatDate(task.dueDate)}
      </div>

      {isOverdue && (
        <p className="mt-1 text-xs font-medium text-danger">Overdue</p>
      )}
    </div>
  );
}

// Task Actions
function TaskActions({
  task,
  onView,
  onEdit,
  onAssign,
  onDelete,
  canManageTasks,
  readOnly,
}) {
  const disabled = readOnly || !canManageTasks;

  const actionClass =
    "rounded-lg p-2.5 text-text-secondary transition-all duration-200 hover:bg-primary/10 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-text-secondary";

  return (
    <div className="flex flex-wrap items-center gap-1">
      <button
        type="button"
        title="View Task"
        aria-label={`View ${task.title}`}
        onClick={() => onView(task)}
        className={actionClass}
      >
        <Eye size={18} />
      </button>

      <button
        type="button"
        title="Edit Task"
        aria-label={`Edit ${task.title}`}
        disabled={disabled}
        onClick={() => onEdit(task)}
        className={actionClass}
      >
        <Pencil size={17} />
      </button>

      {onAssign && (
        <button
          type="button"
          title="Assign Task"
          aria-label={`Assign ${task.title}`}
          disabled={disabled}
          onClick={() => onAssign(task)}
          className={actionClass}
        >
          <UserPlus size={18} />
        </button>
      )}

      <button
        type="button"
        title="Delete Task"
        aria-label={`Delete ${task.title}`}
        disabled={disabled}
        onClick={() => onDelete(task)}
        className="rounded-lg p-2.5 text-text-secondary transition-colors duration-200 hover:bg-danger/10 hover:text-danger focus-visible:outline-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-text-secondary"
      >
        <Trash2 size={17} />
      </button>
    </div>
  );
}

function TaskTable({
  tasks = [],
  members = [],
  onEdit,
  onDelete,
  onStatusChange,
  onView,
  onAssign,
  canManageTasks = true,
  canChangeStatus = () => true,
  readOnly = false,
}) {
  const statusProps = {
    readOnly,
    canChangeStatus,
    onStatusChange,
  };

  const actionProps = {
    onView,
    onEdit,
    onAssign,
    onDelete,
    canManageTasks,
    readOnly,
  };

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto rounded-2xl border border-border bg-surface md:block">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-text-secondary">
            <tr>
              {[
                "Task",
                "Status",
                "Priority",
                "Assignee",
                "Due Date",
                "Actions",
              ].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-4 py-4 font-semibold"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {tasks.map((task) => {
              const assignee = members.find(
                (member) => member._id === task.assignedTo,
              );

              return (
                <tr
                  key={task._id}
                  className="transition-colors duration-200 hover:bg-primary/5"
                >
                  <td className="px-4 py-4">
                    <TaskIdentity task={task} />
                  </td>

                  <td className="min-w-40 px-4 py-4">
                    <TaskStatus task={task} {...statusProps} />
                  </td>

                  <td className="px-4 py-4">
                    <TaskPriority task={task} />
                  </td>

                  <td className="px-4 py-4">
                    <TaskAssignee assignee={assignee} />
                  </td>

                  <td className="px-4 py-4">
                    <TaskDueDate task={task} />
                  </td>

                  <td className="px-4 py-4">
                    <TaskActions task={task} {...actionProps} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Task Cards */}
      <div className="space-y-3 md:hidden">
        {tasks.map((task) => {
          const assignee = members.find(
            (member) => member._id === task.assignedTo,
          );

          return (
            <article
              key={task._id}
              className="space-y-4 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-primary/30"
            >
              <TaskIdentity task={task} />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <TaskPriority task={task} />
                <TaskDueDate task={task} />
              </div>

              <TaskAssignee assignee={assignee} />

              <TaskStatus task={task} {...statusProps} />

              <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                <span className="text-xs font-medium text-text-secondary">
                  Actions
                </span>

                <TaskActions task={task} {...actionProps} />
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

export default TaskTable;
