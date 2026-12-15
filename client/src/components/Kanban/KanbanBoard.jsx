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

import { LayoutGrid, ListTodo, GripVertical } from "lucide-react";

import KanbanColumn from "./KanbanColumns.jsx";

import { TaskCardContent } from "./KanbanTaskCard.jsx";

import Modal from "../ui/Modal.jsx";
import TaskDetails from "../tasks/TaskDetails.jsx";

import useKanban from "../../hooks/useKanban.js";

import { KANBAN_COLUMNS } from "../../constants/kanbanConstants.js";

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
    isArchived,
    isReadOnly,
    totalTasks,
    completedTasks,
    progress,
    canDragTask,
    moveTask,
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

  // Drag End
  const handleDragEnd = ({ active, over }) => {
    setActiveTaskId(null);

    // Invalid drop
    if (!over) return;

    // Validate draggable and droppable types
    if (
      active.data.current?.type !== "task" ||
      over.data.current?.type !== "column"
    ) {
      return;
    }

    const newStatus = over.data.current?.status;

    // Update Redux state
    moveTask(active.id, newStatus);
  };

  // Drag Cancel
  const handleDragCancel = () => {
    setActiveTaskId(null);
  };

  return (
    <div className="min-w-0 space-y-5">
      {/* Board Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <LayoutGrid size={22} className="text-primary" />

            <h2 className="text-xl font-semibold">Kanban Board</h2>
          </div>

          <p className="mt-2 text-sm text-slate-500">
            Drag tasks between columns to update their status.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
          <ListTodo size={18} />

          <span>{totalTasks} Total Tasks</span>
        </div>
      </header>

      {/* Archived Project */}
      {isArchived && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
          This project is archived. The board is read-only.
        </p>
      )}

      {/* Project Progress */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-medium">Project Progress</p>

          <span className="text-sm font-semibold text-primary">
            {progress}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Project progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="h-2.5 overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mt-2 text-xs text-slate-500">
          {completedTasks} of {totalTasks} tasks completed
        </p>
      </div>

      {/* Drag and Drop Context */}
      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="w-full min-w-0 overflow-x-auto pb-4">
          <div className="grid min-w-[1080px] grid-cols-4 gap-4">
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
                  canDragTask={canDragTask}
                  disabled={isReadOnly}
                />
              );
            })}
          </div>
        </div>

        {/* Dragging Preview */}
        {createPortal(
          <DragOverlay dropAnimation={null} zIndex={1000}>
            {activeTask ? (
              <TaskCardContent
                task={activeTask}
                members={projectMembers}
                isOverlay={true}
                dragHandle={
                  <GripVertical size={18} className="text-slate-400" />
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
          />
        )}
      </Modal>
    </div>
  );
}

export default KanbanBoard;
