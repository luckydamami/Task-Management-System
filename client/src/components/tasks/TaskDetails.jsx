import { useSelector } from "react-redux";

import Badge from "../ui/Badge.jsx";
import TaskComments from "../comments/TaskComments.jsx";

import {
  TASK_STATUS_VARIANTS,
  TASK_PRIORITY_VARIANTS,
} from "../../constants/taskConstants.js";

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

function TaskDetails({ projectId, taskId }) {
  const task = useSelector((state) =>
    state.tasks.tasks.find(
      (item) => item._id === taskId && item.projectId === projectId,
    ),
  );

  const members = useSelector((state) => state.members.members);

  if (!task) {
    return <p className="text-sm text-slate-500">Task not found.</p>;
  }

  const assignee = members.find(
    (member) =>
      member.projectId === projectId && member.userId === task.assignedTo,
  );

  const details = [
    {
      label: "Status",
      value: (
        <Badge variant={TASK_STATUS_VARIANTS[task.status]}>
          <span className="capitalize">{task.status.replaceAll("-", " ")}</span>
        </Badge>
      ),
    },
    {
      label: "Priority",
      value: (
        <Badge variant={TASK_PRIORITY_VARIANTS[task.priority]}>
          <span className="capitalize">{task.priority}</span>
        </Badge>
      ),
    },
    {
      label: "Assigned To",
      value: assignee?.name || "Unassigned",
    },
    {
      label: "Due Date",
      value: formatDate(task.dueDate),
    },
    {
      label: "Created At",
      value: formatDate(task.createdAt),
    },
    {
      label: "Completed At",
      value: formatDate(task.completedAt),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Task Information */}
      <div>
        <h2 className="break-words text-2xl font-bold">{task.title}</h2>

        <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
          {task.description || "No description provided."}
        </p>
      </div>

      {/* Task Metadata */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {details.map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-slate-100 bg-slate-50 p-3"
          >
            <p className="text-xs text-slate-500">{item.label}</p>

            <div className="mt-2 text-sm font-medium">{item.value}</div>
          </div>
        ))}
      </div>

      {/* Comments Section */}
      <div className="border-t border-slate-200 pt-6">
        <TaskComments projectId={projectId} taskId={taskId} />
      </div>
    </div>
  );
}

export default TaskDetails;
