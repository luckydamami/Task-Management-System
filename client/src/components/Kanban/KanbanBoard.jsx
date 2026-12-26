import { useState } from "react";
import { createPortal } from "react-dom";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  pointerWithin,
  rectIntersection,
} from "@dnd-kit/core";

import {
  LayoutGrid,
  ListTodo,
  GripVertical,
  Lock,
  AlertCircle,
  AlertTriangle,
  CircleCheck,
  Info,
  LoaderCircle,
} from "lucide-react";

import KanbanColumn from "./KanbanColumns.jsx";
import { TaskCardContent } from "./KanbanTaskCard.jsx";
import Modal from "../ui/Modal.jsx";
import TaskDetails from "../tasks/TaskDetails.jsx";

import useKanban from "../../hooks/useKanban.js";

import { KANBAN_COLUMNS } from "../../constants/kanbanConstants.js";
import toast from "react-hot-toast";
import EmptyState from "../ui/EmptyState.jsx";
import Card from "../ui/Card.jsx";
import Skeleton from "../ui/Skeleton.jsx";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";

import { TASK_STATUS_OPTIONS } from "../../constants/taskConstants.js";

const boardGrid = "grid grid-cols-[repeat(4,minmax(15rem,1fr))] gap-4";

const columnName = (id) =>
  KANBAN_COLUMNS.find((column) => column.id === id)?.title ?? "a column";

const announcements = {
  onDragStart: ({ active }) => `Picked up ${active.data.current?.title || "task"}.`,
  onDragOver: ({ over }) =>
    over ? `Over ${columnName(over.id)}.` : "Outside a column.",
  onDragEnd: ({ active, over }) =>
    over
      ? `Dropped ${active.data.current?.title || "task"} on ${columnName(over.id)}.`
      : "No column selected. Task unchanged.",
  onDragCancel: () => "Drag cancelled. Task unchanged.",
};

// Collision detection
const collisionDetection = (args) => {
  if (args.pointerCoordinates) {
    return pointerWithin(args);
  }

  return rectIntersection(args);
};

function KanbanBoard({ projectId }) {
  // Retrieve Kanban logic from custom hook
  const {
    projectTasks,
    projectMembers,
    currentRole,
    hasAccess,
    isArchived,
    isReadOnly,
    totalTasks,
    completedTasks,
    progress,
    loading,
    error,
    isMoving,
    canDragTask,
    moveTask,
    retry,
  } = useKanban(projectId);

  // Local UI states
  const [viewingTaskId, setViewingTaskId] = useState(null);

  const [activeTaskId, setActiveTaskId] = useState(null);

  // Drag sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),

    useSensor(KeyboardSensor),
  );

  // Currently dragged task
  const activeTask = projectTasks.find((task) => task._id === activeTaskId);

  // Drag Start
  const handleDragStart = ({ active }) => {
    const task = projectTasks.find((item) => item._id === active.id);

    if (!task || !canDragTask(task)) return;

    setActiveTaskId(task._id);
  };

  const handleMoveTask = async (taskId, newStatus) => {
    try {
      const updated = await moveTask(taskId, newStatus);

      if (updated) {
        const label =
          TASK_STATUS_OPTIONS.find((option) => option.value === newStatus)
            ?.label || newStatus;

        toast.success(`Task moved to ${label}`);
      }

      return updated;
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Unable to move task.",
      );

      return false;
    }
  };

  // Drag End
  const handleDragEnd = ({ active, over }) => {
    setActiveTaskId(null);

    if (!over) return;

    if (
      active.data.current?.type !== "task" ||
      over.data.current?.type !== "column"
    ) {
      return;
    }

    const newStatus = over.data.current?.status;

    handleMoveTask(active.id, newStatus);
  };

  // Drag Cancel
  const handleDragCancel = () => {
    setActiveTaskId(null);
  };

  // Loading State
  if (loading) {
    return (
      <div
        className="min-w-0 space-y-5"
        role="status"
        aria-label="Loading Kanban board"
      >
        <Skeleton className="h-28 rounded-2xl" />

        <Skeleton className="h-24 rounded-2xl" />

        <div className="overflow-x-auto pb-4">
          <div className={boardGrid}>
            {KANBAN_COLUMNS.map((column) => (
              <div
                key={column.id}
                className="space-y-3 rounded-2xl border border-border bg-background p-3"
              >
                <Skeleton className="h-10 rounded-xl" />

                {Array.from({ length: 3 }, (_, index) => (
                  <Skeleton key={index} className="h-48 rounded-xl" />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Unable to load Kanban board"
        description={error}
        action={<Button onClick={retry}>Try Again</Button>}
      />
    );
  }

  if (!hasAccess) {
    return (
      <Card>
        <EmptyState
          icon={Lock}
          title="Access Restricted"
          description="Only project members can access this board."
        />
      </Card>
    );
  }

  return (
    <div className="min-w-0 space-y-5">
      {/* Board Header */}
      <Card>
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary-text">
              <LayoutGrid size={27} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-text-primary">
                Kanban Board
              </h2>

              <p className="mt-1 text-sm text-text-secondary">
                Visualize and manage your project workflow.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">
              <ListTodo size={14} />
              {totalTasks} Total Tasks
            </Badge>

            <Badge variant="success">
              <CircleCheck size={14} />
              {completedTasks} Completed
            </Badge>
          </div>
        </header>
      </Card>

      {/* Board Instructions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4">
        <div className="flex items-start gap-3">
          <Info size={19} className="shrink-0 text-primary-text" />

          <div>
            <p className="text-sm font-semibold text-text-primary">
              Workflow Management
            </p>

            <p className="mt-1 text-xs text-text-secondary">
              {isArchived
                ? "This board is available in read-only mode."
                : "Drag tasks between columns or use the Move To dropdown."}
            </p>

            {currentRole === "member" && !isArchived && (
              <p className="mt-1 text-xs text-text-secondary">
                You can only move tasks assigned to you.
              </p>
            )}
          </div>
        </div>

        <Badge variant="primary" dot>
          <span className="capitalize">{currentRole}</span>
        </Badge>
      </div>

      {/* Archived Project */}
      {isArchived && (
        <div className="flex items-start gap-3 rounded-xl border border-warning-text/20 bg-warning-bg p-4 text-sm text-warning-text">
          <AlertTriangle size={20} className="shrink-0" />
          This project is archived. The board is read-only.
        </div>
      )}

      {/* Task Updating State */}
      {isMoving && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-primary-text/20 bg-primary/5 p-3 text-sm text-primary-text"
        >
          <LoaderCircle size={19} className="motion-safe:animate-spin" />
          Updating task status...
        </div>
      )}

      {/* Project Progress */}
      <Card>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-text-primary">
              Project Progress
            </h3>

            <p className="mt-1 text-xs text-text-secondary">
              {completedTasks} of {totalTasks} tasks completed
            </p>
          </div>

          <span
            className={`text-2xl font-extrabold tabular-nums ${
              progress === 100 ? "text-success-text" : "text-primary-text"
            }`}
          >
            {progress}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Project progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="h-3 overflow-hidden rounded-full bg-border"
        >
          <div
            className={`h-full rounded-full motion-safe:transition-all motion-safe:duration-500 ${
              progress === 100
                ? "bg-success-text"
                : "bg-linear-to-r from-primary-text to-secondary-text"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </Card>
      {/* Drag and Drop Context */}
      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable:
              "Press Space to pick up a task. Use arrow keys to move it. Press Space to drop or Escape to cancel. You can also use the Move To dropdown.",
          },
        }}
      >
        <div
          role="region"
          aria-label="Kanban columns"
          tabIndex={0}
          className="w-full min-w-0 overflow-x-auto overscroll-x-contain pb-4 focus-visible:outline-2 focus-visible:outline-focus-ring"
        >
          <div className={boardGrid}>
            {KANBAN_COLUMNS.map((column) => {
              const columnTasks = projectTasks.filter(
                (task) => task.status === column.id,
              );

              return (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  tasks={columnTasks}
                  members={projectMembers}
                  onView={(task) => setViewingTaskId(task._id)}
                  onMoveTask={handleMoveTask}
                  canDragTask={canDragTask}
                  disabled={isReadOnly}
                />
              );
            })}
          </div>
        </div>

        {/* Dragging Preview */}
        {createPortal(
          <DragOverlay
            dropAnimation={null}
            zIndex={1000}
            className="motion-reduce:transition-none!"
          >
            {activeTask ? (
              <TaskCardContent
                task={activeTask}
                members={projectMembers}
                isOverlay={true}
                dragHandle={
                  <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary-text">
                    <GripVertical size={20} />
                  </div>
                }
              />
            ) : null}
          </DragOverlay>,

          document.body,
        )}
      </DndContext>

      {/* Task Details Modal */}
      <Modal
        isOpen={Boolean(viewingTaskId)}
        onClose={() => setViewingTaskId(null)}
        title="Task Details"
        size="xl"
      >
        {viewingTaskId && (
          <TaskDetails
            key={viewingTaskId}
            projectId={projectId}
            taskId={viewingTaskId}
            projectMembers={projectMembers.map((member) => ({
              _id: member.userId,
              name: member.name,
            }))}
          />
        )}
      </Modal>
    </div>
  );
}

export default KanbanBoard;
