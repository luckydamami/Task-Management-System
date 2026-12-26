import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

import Card from "../ui/Card.jsx";
import EmptyState from "../ui/EmptyState.jsx";

// Retain the dashboard status hues while increasing contrast on each surface.
const statusColor = (color) =>
  `color-mix(in srgb, ${color} 70%, var(--color-text-primary))`;

// Custom Chart Tooltip
function ChartTooltip({ active, payload, totalTasks }) {
  if (!active || !payload?.length) return null;

  const item = payload[0].payload;

  const percentage = totalTasks
    ? Math.round((item.value / totalTasks) * 100)
    : 0;

  return (
    <div className="rounded-xl border border-border bg-surface p-3 shadow-md">
      <div className="flex items-center gap-2">
        <span
          className="size-2.5 rounded-full"
          style={{ backgroundColor: statusColor(item.color) }}
        />

        <p className="text-sm font-semibold text-text-primary">{item.name}</p>
      </div>

      <p className="mt-2 text-xs text-text-secondary">
        {item.value} Tasks ({percentage}%)
      </p>
    </div>
  );
}

function TaskStatusChart({ data = [] }) {
  const totalTasks = data.reduce((total, item) => total + item.value, 0);

  return (
    <Card
      title="Task Status"
      description="Overview of your workspace tasks"
      className="h-full min-w-0"
    >
      {totalTasks === 0 ? (
        <EmptyState
          title="No tasks available"
          description="Task statistics will appear here."
        />
      ) : (
        <>
          {/* Donut Chart */}
          <div className="relative h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="65%"
                  outerRadius="90%"
                  paddingAngle={3}
                  cornerRadius={5}
                  stroke="none"
                  isAnimationActive="auto"
                  animationDuration={800}
                >
                  {data.map((item) => (
                    <Cell
                      key={item.name}
                      fill={statusColor(item.color)}
                      className="motion-safe:transition-opacity motion-safe:duration-200 hover:opacity-95"
                    />
                  ))}
                </Pie>

                <Tooltip
                  isAnimationActive="auto"
                  content={<ChartTooltip totalTasks={totalTasks} />}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Statistics */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-extrabold tracking-tight text-text-primary">
                {totalTasks}
              </span>

              <span className="mt-1 text-xs font-medium text-text-secondary">
                Total Tasks
              </span>
            </div>
          </div>

          {/* Status Legend */}
          <div className="space-y-2 border-t border-border pt-4">
            {data.map((item) => {
              const percentage = Math.round((item.value / totalTasks) * 100);

              return (
                <div
                  key={item.name}
                  className="flex items-center gap-3 rounded-xl p-3 motion-safe:transition-colors motion-safe:duration-200 hover:bg-background"
                >
                  <span
                    className="size-3 shrink-0 rounded-full"
                    style={{ backgroundColor: statusColor(item.color) }}
                  />

                  <span className="text-sm font-medium text-text-secondary">
                    {item.name}
                  </span>

                  <span className="ml-auto text-sm font-bold text-text-primary">
                    {item.value}
                  </span>

                  <span className="min-w-12 rounded-md bg-background px-2 py-1 text-center text-xs font-semibold text-text-secondary">
                    {percentage}%
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </Card>
  );
}

export default TaskStatusChart;
