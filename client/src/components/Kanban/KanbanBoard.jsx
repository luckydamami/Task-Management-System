import { useSelector } from "react-redux";
import { DndContext } from "@dnd-kit/core";
import { LayoutGrid } from "lucide-react";

import Card from "../ui/Card.jsx";

import { KANBAN_COLUMNS } from "../../constants/kanbanConstants.js";

function KanbanBoard({ projectId }) {
  const allTasks = useSelector((state) => state.tasks.tasks);

  const projectTasks = allTasks.filter((task) => task.projectId === projectId);

  return (
    <div className="min-w-0 space-y-5">
      {/* Board Header */}
      <header>
        <div className="flex items-center gap-2">
          <LayoutGrid size={22} className="text-primary" />

          <h2 className="text-xl font-semibold">Kanban Board</h2>
        </div>

        <p className="mt-2 text-sm text-slate-500">
          Manage and track your project tasks visually.
        </p>
      </header>

      {/* Board Container */}
      <DndContext>
        <div className="overflow-x-auto pb-4">
          <div className="grid min-w-[1040px] grid-cols-4 gap-4">
            {KANBAN_COLUMNS.map((column) => {
              const columnTasks = projectTasks.filter(
                (task) => task.status === column.id,
              );

              return (
                <section
                  key={column.id}
                  className="min-h-[400px] min-w-0 rounded-xl bg-slate-100 p-3"
                >
                  {/* Column Header */}
                  <div className={`mb-4 h-1 rounded-full ${column.color}`} />

                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-semibold">{column.title}</h3>

                    <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium">
                      {columnTasks.length}
                    </span>
                  </div>

                  {/* Temporary Task Cards */}
                  <div className="space-y-3">
                    {columnTasks.map((task) => (
                      <Card key={task._id}>
                        <p className="break-words text-sm font-medium">
                          {task.title}
                        </p>

                        <p className="mt-2 text-xs capitalize text-slate-500">
                          {task.priority} priority
                        </p>
                      </Card>
                    ))}

                    {columnTasks.length === 0 && (
                      <div className="rounded-lg border-2 border-dashed border-slate-200 p-5 text-center">
                        <p className="text-xs text-slate-400">No tasks</p>
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </DndContext>
    </div>
  );
}

export default KanbanBoard;
