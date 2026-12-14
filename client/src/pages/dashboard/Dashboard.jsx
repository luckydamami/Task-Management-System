import { useSelector } from "react-redux";

import { FolderKanban, ListTodo, CircleCheck, ClockAlert } from "lucide-react";

import StatCard from "../../components/dashboard/StatCard.jsx";
import TaskStatusChart from "../../components/dashboard/TaskStatusChart.jsx";
import RecentProjects from "../../components/dashboard/RecentProjects.jsx";
import UpcomingTasks from "../../components/dashboard/UpcomingTasks.jsx";

import {
  dashboardStats,
  taskStatusData,
  recentProjects,
  upcomingTasks,
} from "../../constants/dashboardMockData.js";

function Dashboard() {
  const user = useSelector((state) => state.auth.user);

  const completionRate = dashboardStats.totalTasks
    ? Math.round(
        (dashboardStats.completedTasks / dashboardStats.totalTasks) * 100,
      )
    : 0;

  const stats = [
    {
      title: "Total Projects",
      value: dashboardStats.totalProjects,
      icon: FolderKanban,
      variant: "primary",
      description: "All workspace projects",
    },
    {
      title: "Total Tasks",
      value: dashboardStats.totalTasks,
      icon: ListTodo,
      variant: "info",
      description: "Across all projects",
    },
    {
      title: "Completed Tasks",
      value: dashboardStats.completedTasks,
      icon: CircleCheck,
      variant: "success",
      description: `${completionRate}% completion rate`,
    },
    {
      title: "Overdue Tasks",
      value: dashboardStats.overdueTasks,
      icon: ClockAlert,
      variant: "danger",
      description: "Require your attention",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
            Welcome back, {user?.name?.split(" ")[0] || "User"}!
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Here's what's happening with your workspace today.
          </p>
        </div>

        <span className="text-sm font-medium text-slate-500">
          {new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </span>
      </header>

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </section>

      {/* Dashboard Analytics */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="min-w-0 xl:col-span-2">
          <TaskStatusChart data={taskStatusData} />
        </div>

        <div className="min-w-0 xl:col-span-3">
          <RecentProjects projects={recentProjects} />
        </div>
      </section>

      {/* Upcoming Tasks */}
      <section className="min-w-0">
        <UpcomingTasks tasks={upcomingTasks} />
      </section>
    </div>
  );
}

export default Dashboard;
