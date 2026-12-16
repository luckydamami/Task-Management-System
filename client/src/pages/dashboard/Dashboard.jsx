import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

import {
  FolderKanban,
  ListTodo,
  CircleCheck,
  ClockAlert,
  AlertCircle,
} from "lucide-react";

import StatCard from "../../components/dashboard/StatCard.jsx";
import TaskStatusChart from "../../components/dashboard/TaskStatusChart.jsx";
import RecentProjects from "../../components/dashboard/RecentProjects.jsx";
import UpcomingTasks from "../../components/dashboard/UpcomingTasks.jsx";

import Spinner from "../../components/ui/Spinner.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Button from "../../components/ui/Button.jsx";

import { getDashboardData } from "../../api/workspaceApi.js";

import { getApiErrorMessage } from "../../utils/apiError.js";

function Dashboard() {
  const user = useSelector((state) => state.auth.user);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch real dashboard data
  useEffect(() => {
    const controller = new AbortController();

    const loadDashboard = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await getDashboardData(controller.signal);

        if (!controller.signal.aborted) {
          setData(result);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(getApiErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => controller.abort();
  }, [refreshKey, user?._id]);

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <Spinner size={40} label="Loading dashboard..." />
      </div>
    );
  }

  // Error
  if (error || !data) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Unable to load dashboard"
        description={error || "Dashboard data is unavailable."}
        action={
          <Button onClick={() => setRefreshKey((previous) => previous + 1)}>
            Try Again
          </Button>
        }
      />
    );
  }

  const { dashboardStats, taskStatusData, recentProjects, upcomingTasks } =
    data;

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
            Here is what is happening with your workspace today.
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
