import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays } from "lucide-react";

import Card from "../ui/Card.jsx";
import Badge from "../ui/Badge.jsx";
import EmptyState from "../ui/EmptyState.jsx";

import { ROUTES } from "../../constants/routes.js";

const priorityVariants = {
  low: "default",
  medium: "info",
  high: "warning",
  urgent: "danger",
};

const formatDate = (date) => {
  if (!date) return "No due date";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function UpcomingTasks({ tasks = [] }) {
  return (
    <Card>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Upcoming Tasks</h2>

          <p className="mt-1 text-sm text-slate-500">
            Keep track of your upcoming deadlines
          </p>
        </div>

        <Link
          to={ROUTES.MY_TASKS}
          className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          View my tasks
          <ArrowRight size={16} />
        </Link>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          title="No upcoming tasks"
          description="You are all caught up!"
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Task</th>

                <th className="px-4 py-3 font-semibold">Project</th>

                <th className="px-4 py-3 font-semibold">Priority</th>

                <th className="px-4 py-3 font-semibold">Due Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {tasks.map((task) => (
                <tr key={task._id} className="hover:bg-slate-50">
                  <td className="px-4 py-4 font-medium text-slate-900">
                    {task.title}
                  </td>

                  <td className="px-4 py-4 text-slate-600">
                    {task.projectName}
                  </td>

                  <td className="px-4 py-4">
                    <Badge variant={priorityVariants[task.priority]}>
                      <span className="capitalize">{task.priority}</span>
                    </Badge>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2 whitespace-nowrap text-slate-500">
                      <CalendarDays size={16} />
                      {formatDate(task.dueDate)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

export default UpcomingTasks;
