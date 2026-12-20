import { Pencil, Trash2, CalendarDays, Eye, UserPlus } from "lucide-react";
import Badge from "../ui/Badge.jsx";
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
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[850px] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            {[
              "Task",
              "Status",
              "Priority",
              "Assignee",
              "Due Date",
              "Actions",
            ].map((heading) => (
              <th key={heading} scope="col" className="px-4 py-3 font-semibold">
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {tasks.map((task) => {
            const assignee = members.find(
              (member) => member._id === task.assignedTo,
            );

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
              <tr key={task._id} className="hover:bg-slate-50">
                {/* Task Title */}
                <td className="px-4 py-4">
                  <p className="font-medium text-slate-900">{task.title}</p>

                  <p className="mt-1 max-w-56 truncate text-xs text-slate-500">
                    {task.description || "No description"}
                  </p>
                </td>

                {/* Status */}
                <td className="px-4 py-4">
                  <select
                    aria-label={`Status of ${task.title}`}
                    value={task.status}
                    disabled={readOnly || !canChangeStatus(task)}
                    onChange={(event) =>
                      onStatusChange(task, event.target.value)
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium outline-none focus:border-primary"
                  >
                    {getTaskStatusOptions(task.status).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </td>

                {/* Priority */}
                <td className="px-4 py-4">
                  <Badge variant={TASK_PRIORITY_VARIANTS[task.priority]}>
                    <span className="capitalize">{task.priority}</span>
                  </Badge>
                </td>

                {/* Assignee */}
                <td className="px-4 py-4">
                  {assignee ? (
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-primary">
                        {assignee.name.charAt(0)}
                      </div>

                      <span className="whitespace-nowrap">{assignee.name}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">Unassigned</span>
                  )}
                </td>

                {/* Due Date */}
                <td className="px-4 py-4">
                  <div
                    className={`flex items-center gap-2 whitespace-nowrap text-xs ${
                      isOverdue ? "font-medium text-danger" : "text-slate-500"
                    }`}
                  >
                    <CalendarDays size={15} />

                    {formatDate(task.dueDate)}
                  </div>

                  {isOverdue && (
                    <p className="mt-1 text-xs text-danger">Overdue</p>
                  )}
                </td>

                {/* Actions */}
                <td className="px-4 py-4">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`View ${task.title}`}
                      onClick={() => onView(task)}
                      className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-primary"
                    >
                      <Eye size={17} />
                    </button>
                    {/* <button
                      type="button"
                      disabled={readOnly || !canManageTasks}
                      aria-label={`Assign ${task.title}`}
                      onClick={() => onAssign(task)}
                      className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-primary disabled:opacity-40"
                    >
                      <UserPlus size={16} />
                    </button> */}
                    <button
                      type="button"
                      disabled={readOnly || !canManageTasks}
                      aria-label={`Edit ${task.title}`}
                      onClick={() => onEdit(task)}
                      className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-primary disabled:opacity-40"
                    >
                      <Pencil size={16} />
                    </button>

                    {onAssign && (
                      <button
                        type="button"
                        aria-label={`Assign ${task.title}`}
                        title="Assign Task"
                        disabled={readOnly || !canManageTasks}
                        onClick={() => onAssign(task)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <UserPlus size={17} />
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={readOnly || !canManageTasks}
                      aria-label={`Delete ${task.title}`}
                      onClick={() => onDelete(task)}
                      className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-danger disabled:opacity-40"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default TaskTable;
