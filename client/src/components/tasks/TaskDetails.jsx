import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { fetchTaskById } from "../../features/tasks/taskThunks.js";

import Spinner from "../ui/Spinner.jsx";
import Badge from "../ui/Badge.jsx";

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
function TaskDetails({ projectId, taskId, projectMembers = [] }) {
  const dispatch = useDispatch();
  const { selectedTask, detailLoading, detailError } = useSelector(
    (state) => state.tasks,
  );

  useEffect(() => {
    const request = dispatch(fetchTaskById({ projectId, taskId }));
    return () => request.abort();
  }, [dispatch, projectId, taskId]);

  const task =
    selectedTask?._id === taskId && selectedTask?.projectId === projectId
      ? selectedTask
      : null;

  if (detailLoading) {
    return (
      <div className="flex min-h-40 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (detailError) {
    return <p className="text-sm text-danger">{detailError}</p>;
  }

  if (!task) {
    return <p className="text-sm text-slate-500">Loading task details...</p>;
  }

  const assignee = projectMembers.find(
    (member) => member._id === task.assignedTo,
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
      value:
        assignee?.name || (task.assignedTo ? "Unknown user" : "Unassigned"),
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

      {/* Comments API integration pending */}
      <div className="border-t border-slate-200 pt-5">
        <h3 className="font-semibold">Comments</h3>
        <p className="mt-2 text-sm text-slate-500">
          Comments API integration will be completed in Step 10.7.
        </p>
      </div>
    </div>
  );
}

export default TaskDetails;
