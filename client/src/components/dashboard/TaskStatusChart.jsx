import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

import Card from "../ui/Card.jsx";
import EmptyState from "../ui/EmptyState.jsx";

function TaskStatusChart({ data = [] }) {
  const totalTasks = data.reduce((total, item) => total + item.value, 0);

  return (
    <Card
      title="Task Status"
      description="Overview of task distribution"
      className="min-w-0"
    >
      {totalTasks === 0 ? (
        <EmptyState
          title="No tasks available"
          description="Task statistics will appear here."
        />
      ) : (
        <>
          <div className="relative h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="58%"
                  outerRadius="85%"
                  paddingAngle={3}
                  stroke="none"
                >
                  {data.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            {/* Chart Center Text */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold">{totalTasks}</span>

              <span className="text-xs text-slate-500">Total Tasks</span>
            </div>
          </div>

          {/* Chart Legend */}
          <div className="grid grid-cols-2 gap-3">
            {data.map((item) => (
              <div key={item.name} className="flex items-center gap-2 text-sm">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />

                <span className="text-slate-600">{item.name}</span>

                <span className="ml-auto font-semibold">{item.value}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </Card>
  );
}

export default TaskStatusChart;
