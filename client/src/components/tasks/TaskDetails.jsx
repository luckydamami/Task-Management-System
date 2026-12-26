import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  ListTodo,
  Flag,
  UserRound,
  CalendarDays,
  Clock,
  CircleCheck,
  FileText,
  AlertCircle,
  Layers,
} from "lucide-react";

import { fetchTaskById } from "../../features/tasks/taskThunks.js";

import TaskComments from "../comments/TaskComments.jsx";
import Badge from "../ui/Badge.jsx";
import Card from "../ui/Card.jsx";
import Button from "../ui/Button.jsx";
import Skeleton from "../ui/Skeleton.jsx";
import EmptyState from "../ui/EmptyState.jsx";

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

function TaskDetailsSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading task details">
      <Skeleton className="h-28 w-full rounded-2xl" />

      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-20 rounded-xl" />
        ))}
      </div>

      <Skeleton className="h-32 rounded-2xl" />
    </div>
  );
}

function TaskDetails({ projectId, taskId, projectMembers = [] }) {
  const dispatch = useDispatch();
  const [refreshKey, setRefreshKey] = useState(0);

  const { selectedTask, detailLoading, detailError } = useSelector(
    (state) => state.tasks,
  );

  useEffect(() => {
    const request = dispatch(fetchTaskById({ projectId, taskId }));

    return () => request.abort();
  }, [dispatch, projectId, taskId, refreshKey]);

  const task =
    selectedTask?._id === taskId && selectedTask?.projectId === projectId
      ? selectedTask
      : null;

  if (detailLoading) {
    return <TaskDetailsSkeleton />;
  }

  if (detailError) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Unable to load task"
        description={detailError}
        action={
          <Button onClick={() => setRefreshKey((previous) => previous + 1)}>
            Try Again
          </Button>
        }
      />
    );
  }

  if (!task) {
    return <TaskDetailsSkeleton />;
  }

  const assignee = projectMembers.find(
    (member) => member._id === task.assignedTo,
  );

  const details = [
    {
      label: "Status",
      icon: Layers,
      value: (
        <Badge variant={TASK_STATUS_VARIANTS[task.status] || "default"} dot>
          <span className="capitalize">{task.status.replaceAll("-", " ")}</span>
        </Badge>
      ),
    },
    {
      label: "Priority",
      icon: Flag,
      value: (
        <Badge variant={TASK_PRIORITY_VARIANTS[task.priority] || "default"} dot>
          <span className="capitalize">{task.priority}</span>
        </Badge>
      ),
    },
    {
      label: "Assigned To",
      icon: UserRound,
      value:
        assignee?.name || (task.assignedTo ? "Unknown user" : "Unassigned"),
    },
    {
      label: "Due Date",
      icon: CalendarDays,
      value: formatDate(task.dueDate),
    },
    {
      label: "Created At",
      icon: Clock,
      value: formatDate(task.createdAt),
    },
    {
      label: "Completed At",
      icon: CircleCheck,
      value: formatDate(task.completedAt),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Task Header */}
      <div className="flex items-start gap-4 rounded-2xl border border-primary-text/15 bg-primary/5 p-5">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary-text">
          <ListTodo size={27} />
        </div>

        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-text">
            Task Overview
          </p>

          <h2 className="mt-2 break-words text-xl font-bold text-text-primary sm:text-2xl">
            {task.title}
          </h2>
        </div>
      </div>

      {/* Task Metadata */}
      <div className="grid gap-3 sm:grid-cols-2">
        {details.map((item) => (
          <div
            key={item.label}
            className="flex min-w-0 items-center gap-3 rounded-xl border border-border bg-surface p-4 motion-safe:transition-colors hover:border-primary-text/30 hover:bg-background"
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-text">
              <item.icon size={19} />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-text-secondary">{item.label}</p>

              <div className="mt-1 break-words text-sm font-semibold text-text-primary">
                {item.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Description */}
      <Card>
        <div className="mb-3 flex items-center gap-2">
          <FileText size={20} className="text-primary-text" />

          <h3 className="font-semibold text-text-primary">Task Description</h3>
        </div>

        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-text-secondary">
          {task.description || "No description provided."}
        </p>
      </Card>

      {/* Comments */}
      <div className="border-t border-border pt-6">
        <TaskComments
          key={`${projectId}-${taskId}`}
          projectId={projectId}
          taskId={taskId}
        />
      </div>
    </div>
  );
}

export default TaskDetails;
