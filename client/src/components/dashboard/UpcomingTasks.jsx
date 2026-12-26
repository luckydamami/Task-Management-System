import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, ListTodo, FolderKanban } from "lucide-react";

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

function TaskPriority({ priority }) {
  return (
    <Badge variant={priorityVariants[priority] || "default"}>
      <span className="capitalize">{priority}</span>
    </Badge>
  );
}

function TaskDueDate({ date }) {
  return (
    <div className="flex items-center gap-2 whitespace-nowrap text-xs font-medium text-text-secondary">
      <CalendarDays size={16} className="shrink-0" />
      {formatDate(date)}
    </div>
  );
}

function UpcomingTasks({ tasks = [] }) {
  return (
    <Card className="min-w-0">
      {/* Section Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-text-primary">
            Upcoming Tasks
          </h2>

          <p className="mt-1 text-sm text-text-secondary">
            Keep track of your upcoming deadlines
          </p>
        </div>

        <Link
          to={ROUTES.MY_TASKS}
          className="group flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
        >
          View my tasks
          <ArrowRight
            size={16}
            className="transition-transform motion-safe:group-hover:translate-x-1"
          />
        </Link>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title="No upcoming tasks"
          description="You are all caught up!"
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-xl border border-border md:block">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-text-secondary">
                <tr>
                  {["Task", "Project", "Priority", "Due Date"].map(
                    (heading) => (
                      <th
                        key={heading}
                        scope="col"
                        className="px-4 py-4 font-semibold"
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {tasks.map((task) => (
                  <tr
                    key={task._id}
                    className="group transition-colors duration-300 hover:bg-primary/5"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 motion-safe:group-hover:scale-110">
                          <ListTodo size={18} />
                        </div>

                        <span className="font-semibold text-text-primary">
                          {task.title}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-text-secondary">
                      {task.projectName}
                    </td>

                    <td className="px-4 py-4">
                      <TaskPriority priority={task.priority} />
                    </td>

                    <td className="px-4 py-4">
                      <TaskDueDate date={task.dueDate} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Task Cards */}
          <div className="space-y-3 md:hidden">
            {tasks.map((task) => (
              <div
                key={task._id}
                className="rounded-xl border border-border p-4 transition-colors duration-300 hover:border-primary/30 hover:bg-primary/5"
              >
                <div className="flex items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <ListTodo size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-sm font-bold text-text-primary">
                      {task.title}
                    </h3>

                    <div className="mt-2 flex items-center gap-2 text-xs text-text-secondary">
                      <FolderKanban size={14} className="shrink-0" />

                      <span className="min-w-0 break-words">
                        {task.projectName}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <TaskPriority priority={task.priority} />
                  <TaskDueDate date={task.dueDate} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </Card>
  );
}

export default UpcomingTasks;
