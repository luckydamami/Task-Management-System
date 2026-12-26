import { useDroppable } from "@dnd-kit/core";

import { Inbox, Circle, Clock, Eye, CircleCheck } from "lucide-react";

import KanbanTaskCard from "./KanbanTaskCard.jsx";

const columnIcons = {
  todo: Circle,
  "in-progress": Clock,
  "in-review": Eye,
  completed: CircleCheck,
};

function KanbanColumn({
  column,
  tasks = [],
  members = [],
  onView,
  onMoveTask,
  canDragTask,
  disabled = false,
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,

    data: {
      type: "column",
      status: column.id,
    },

    disabled,
  });

  const Icon = columnIcons[column.id] || Circle;

  return (
    <section
      ref={setNodeRef}
      aria-label={column.title}
      className={`min-h-[480px] min-w-0 overflow-hidden rounded-2xl border motion-safe:transition-all motion-safe:duration-200 ${
        isOver && !disabled
          ? "border-focus-ring bg-primary/10 ring-2 ring-inset ring-focus-ring"
          : "border-border bg-background"
      }`}
    >
      {/* Column Accent */}
      <div className={`h-1 ${column.color}`} />

      {/* Column Header */}
      <header className="border-b border-border bg-surface p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${column.background} ${column.textColor}`}
            >
              <Icon size={19} />
            </div>

            <h3 className="text-sm font-bold text-text-primary">
              {column.title}
            </h3>
          </div>

          <span
            className={`rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums ${column.background} ${column.textColor}`}
          >
            {tasks.length}
          </span>
        </div>
      </header>

      {/* Task Cards */}
      <div className="space-y-3 p-3">
        {tasks.map((task) => (
          <KanbanTaskCard
            key={task._id}
            task={task}
            members={members}
            onView={onView}
            onMoveTask={onMoveTask}
            disabled={disabled || !canDragTask(task)}
          />
        ))}

        {/* Empty Column */}
        {tasks.length === 0 && (
          <div
            className={`flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed bg-surface p-4 text-center motion-safe:transition-colors ${
              isOver && !disabled ? "border-focus-ring" : "border-border"
            }`}
          >
            <div
              className={`flex size-12 items-center justify-center rounded-xl ${column.background} ${column.textColor}`}
            >
              <Inbox size={24} />
            </div>

            <div>
              <p className="text-sm font-semibold text-text-primary">
                {isOver && !disabled ? "Drop task here" : "No tasks yet"}
              </p>

              <p className="mt-1 text-xs text-text-secondary">
                {disabled
                  ? "This column is read-only."
                  : "Move tasks to this column."}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default KanbanColumn;
