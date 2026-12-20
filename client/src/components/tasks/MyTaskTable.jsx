import { Link, generatePath } from "react-router-dom";
import { Eye, CalendarDays } from "lucide-react";

import Badge from "../ui/Badge.jsx";

import { ROUTES } from "../../constants/routes.js";

import {
  getTaskStatusOptions,
  TASK_PRIORITY_VARIANTS,
} from "../../constants/taskConstants.js";

import { formatTaskDate, isTaskOverdue } from "../../utils/taskUtils.js";

function MyTaskTable({
  tasks = [],
  projects = [],
  onView,
  onStatusChange,
  canUpdateStatus,
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[750px] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            {[
              "Task",
              "Project",
              "Status",
              "Priority",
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
            const project = projects.find(
              (item) => item._id === task.projectId,
            );

            const overdue = isTaskOverdue(task);

            return (
              <tr key={task._id} className="hover:bg-slate-50">
                {/* Task */}
                <td className="px-4 py-4">
                  <p className="font-medium text-slate-900">{task.title}</p>

                  <p className="mt-1 max-w-48 truncate text-xs text-slate-500">
                    {task.description || "No description"}
                  </p>
                </td>

                {/* Project */}
                <td className="px-4 py-4">
                  {project ? (
                    <Link
                      to={generatePath(ROUTES.PROJECT_DETAILS, {
                        projectId: project._id,
                      })}
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      {project.name}
                    </Link>
                  ) : (
                    <span className="text-slate-400">Project unavailable</span>
                  )}
                </td>

                {/* Status */}
                <td className="px-4 py-4">
                  <select
                    value={task.status}
                    disabled={!canUpdateStatus(task)}
                    aria-label={`Status of ${task.title}`}
                    onChange={(event) =>
                      onStatusChange(task, event.target.value)
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs outline-none focus:border-primary disabled:opacity-50"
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

                {/* Due Date */}
                <td className="px-4 py-4">
                  <div
                    className={`flex items-center gap-2 whitespace-nowrap text-xs ${
                      overdue ? "text-danger" : "text-slate-500"
                    }`}
                  >
                    <CalendarDays size={15} />

                    {formatTaskDate(task.dueDate)}
                  </div>

                  {overdue && (
                    <p className="mt-1 text-xs font-medium text-danger">
                      Overdue
                    </p>
                  )}
                </td>

                {/* View Details */}
                <td className="px-4 py-4">
                  <button
                    type="button"
                    aria-label={`View ${task.title}`}
                    onClick={() => onView(task)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-primary"
                  >
                    <Eye size={18} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default MyTaskTable;
