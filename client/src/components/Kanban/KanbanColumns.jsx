import { useDroppable } from "@dnd-kit/core";
import { Inbox } from "lucide-react";

import KanbanTaskCard from "./KanbanTaskCard.jsx";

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

  return (
    <section
      ref={setNodeRef}
      aria-label={column.title}
      className={`min-h-[450px] min-w-0 rounded-xl border p-3 transition-colors ${
        isOver
          ? "border-primary bg-indigo-50 ring-2 ring-indigo-200"
          : "border-slate-200 bg-slate-100"
      }`}
    >
      {/* Column Color */}
      <div className={`mb-4 h-1 rounded-full ${column.color}`} />

      {/* Column Header */}
      <div className="mb-4 flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${column.color}`} />

          <h3 className="text-sm font-semibold text-slate-700">
            {column.title}
          </h3>
        </div>

        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600">
          {tasks.length}
        </span>
      </div>

      {/* Task Cards */}
      <div className="space-y-3">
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

        {/* Empty State */}
        {tasks.length === 0 && (
          <div className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 p-4">
            <Inbox size={25} className="text-slate-400" />

            <p className="text-xs font-medium text-slate-500">
              {isOver ? "Drop task here" : "No tasks"}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default KanbanColumn;
