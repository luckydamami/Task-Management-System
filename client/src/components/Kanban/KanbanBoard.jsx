import { useState } from "react";
import { useSelector } from "react-redux";
import { DndContext } from "@dnd-kit/core";
import { LayoutGrid, ListTodo } from "lucide-react";

import KanbanColumn from "./KanbanColumns.jsx";

import Modal from "../ui/Modal.jsx";
import TaskDetails from "../tasks/TaskDetails.jsx";

import { KANBAN_COLUMNS } from "../../constants/kanbanConstants.js";

import { TASK_STATUS } from "../../constants/taskConstants.js";

function KanbanBoard({ projectId }) {
  const allTasks = useSelector((state) => state.tasks.tasks);

  const allMembers = useSelector((state) => state.members.members);

  const project = useSelector((state) =>
    state.projects.projects.find((item) => item._id === projectId),
  );

  const [viewingTaskId, setViewingTaskId] = useState(null);

  // Current project tasks
  const projectTasks = allTasks.filter((task) => task.projectId === projectId);

  // Current project members
  const projectMembers = allMembers.filter(
    (member) => member.projectId === projectId,
  );

  // Project statistics
  const totalTasks = projectTasks.length;

  const completedTasks = projectTasks.filter(
    (task) => task.status === TASK_STATUS.COMPLETED,
  ).length;

  const progress = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  const isArchived = project?.status === "archived";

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
            Manage and track your project tasks visually.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
          <ListTodo size={18} />

          <span>{totalTasks} Total Tasks</span>
        </div>
      </header>

      {/* Archived Project Message */}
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

      {/* Kanban Columns */}
      <DndContext>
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
                />
              );
            })}
          </div>
        </div>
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
