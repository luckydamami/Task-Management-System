import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  ArrowLeft,
  ListTodo,
  CircleCheck,
  ChartNoAxesCombined,
  AlertCircle,
  FolderKanban,
  LayoutDashboard,
  Columns3,
  Users,
  ShieldCheck,
  CalendarDays,
  FileText,
} from "lucide-react";

import KanbanBoard from "../../components/Kanban/KanbanBoard.jsx";

import Card from "../../components/ui/Card.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Skeleton from "../../components/ui/Skeleton.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";

import StatCard from "../../components/dashboard/StatCard.jsx";
import ProjectTasks from "../../components/tasks/ProjectTasks.jsx";
import ProjectMembers from "../../components/members/ProjectMembers.jsx";

import { fetchProjectById } from "../../features/projects/projectThunks.js";

import { PROJECT_STATUS_VARIANTS } from "../../constants/projectConstants.js";
import { ROUTES } from "../../constants/routes.js";

const tabs = [
  {
    label: "Overview",
    value: "overview",
    icon: LayoutDashboard,
  },
  {
    label: "Tasks",
    value: "tasks",
    icon: ListTodo,
  },
  {
    label: "Board",
    value: "board",
    icon: Columns3,
  },
  {
    label: "Team Members",
    value: "members",
    icon: Users,
  },
];

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Not specified";

function ProjectDetailsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading project details"
      className="space-y-6"
    >
      <Skeleton className="h-5 w-36" />

      <Card>
        <Skeleton className="size-14 rounded-xl" />
        <Skeleton className="mt-4 h-8 w-2/3" />
        <Skeleton className="mt-3 h-4 w-3/4" />
        <Skeleton className="mt-5 h-8 w-full" />
      </Card>

      <Skeleton className="h-14 w-full" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Card key={index}>
            <Skeleton className="h-4 w-32" />
            <Skeleton className="mt-4 h-9 w-20" />
            <Skeleton className="mt-4 h-3 w-full" />
          </Card>
        ))}
      </div>

      <Card>
        <Skeleton className="h-6 w-40" />
        <Skeleton className="mt-5 h-4 w-full" />
        <Skeleton className="mt-3 h-4 w-3/4" />
      </Card>
    </div>
  );
}

function ProjectDetails() {
  const { projectId } = useParams();
  const dispatch = useDispatch();

  const { selectedProject, detailLoading, detailError } = useSelector(
    (state) => state.projects,
  );

  const [activeTab, setActiveTab] = useState("overview");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const request = dispatch(fetchProjectById(projectId));

    return () => request.abort();
  }, [dispatch, projectId, refreshKey]);

  const project = selectedProject?._id === projectId ? selectedProject : null;

  // Loading
  if (detailLoading) {
    return <ProjectDetailsSkeleton />;
  }

  // Error
  if (detailError) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Unable to load project"
        description={detailError}
        action={
          <Button onClick={() => setRefreshKey((previous) => previous + 1)}>
            Try Again
          </Button>
        }
      />
    );
  }

  if (!project) {
    return <ProjectDetailsSkeleton />;
  }

  // Project Statistics
  const totalTasks = project.totalTasks ?? 0;
  const completedTasks = project.completedTasks ?? 0;

  const progress = totalTasks
    ? Math.max(
        0,
        Math.min(100, Math.round((completedTasks / totalTasks) * 100)),
      )
    : 0;

  return (
    <div className="min-w-0 space-y-6">
      {/* Back Link */}
      <Link
        to={ROUTES.PROJECTS}
        className="group inline-flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 text-sm font-semibold text-primary-text motion-safe:transition-colors hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      >
        <ArrowLeft
          size={17}
          className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1"
        />
        Back to Projects
      </Link>

      {/* Project Header */}
      <Card className="overflow-hidden">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary-text sm:size-16">
              <FolderKanban size={30} />
            </div>

            <div className="min-w-0">
              <h1 className="break-words text-2xl font-extrabold tracking-tight text-text-primary md:text-3xl">
                {project.name}
              </h1>

              <p className="mt-2 text-sm text-text-secondary">
                Manage your project and track its progress.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge
              variant={PROJECT_STATUS_VARIANTS[project.status] || "default"}
              dot
            >
              <span className="capitalize">
                {project.status.replaceAll("-", " ")}
              </span>
            </Badge>

            {project.role && (
              <Badge variant="primary">
                <ShieldCheck size={14} />
                <span className="capitalize">{project.role}</span>
              </Badge>
            )}
          </div>
        </header>

        {/* Project Dates */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-background p-2.5 text-primary-text">
              <CalendarDays size={20} />
            </div>

            <div>
              <p className="text-xs text-text-secondary">Start Date</p>
              <p className="mt-1 text-sm font-semibold text-text-primary">
                {formatDate(project.startDate)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-background p-2.5 text-secondary-text">
              <CalendarDays size={20} />
            </div>

            <div>
              <p className="text-xs text-text-secondary">Deadline</p>
              <p className="mt-1 text-sm font-semibold text-text-primary">
                {formatDate(project.endDate)}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Project Navigation */}
      <nav
        aria-label="Project sections"
        className="flex gap-2 overflow-x-auto rounded-xl border border-border bg-surface p-2"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.value;

          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                if (tab.value === "overview" && activeTab !== "overview") {
                  setRefreshKey((previous) => previous + 1);
                }

                setActiveTab(tab.value);
              }}
              className={`flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-3 text-sm font-semibold motion-safe:transition-colors motion-safe:duration-200 focus-visible:outline-2 focus-visible:outline-focus-ring ${
                isActive
                  ? "bg-primary text-white shadow-sm"
                  : "text-text-secondary hover:bg-primary/10 hover:text-primary-text"
              }`}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Overview */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Total Tasks"
              value={totalTasks}
              icon={ListTodo}
              variant="primary"
              description="All project tasks"
            />

            <StatCard
              title="Completed Tasks"
              value={completedTasks}
              icon={CircleCheck}
              variant="success"
              description="Successfully completed"
            />

            <StatCard
              title="Project Progress"
              value={`${progress}%`}
              icon={ChartNoAxesCombined}
              variant="info"
              description="Overall completion rate"
            />
          </div>

          {/* Progress Overview */}
          <Card
            title="Project Progress"
            description="Track overall task completion."
          >
            <div className="mt-2 rounded-xl border border-border bg-background p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-text-secondary">
                  Completion Rate
                </span>

                <span className="text-xl font-extrabold text-primary-text">
                  {progress}%
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Project completion"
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

              <p className="mt-3 text-xs text-text-secondary">
                {completedTasks} of {totalTasks} tasks completed
              </p>
            </div>
          </Card>

          {/* Project Description */}
          <Card>
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2.5 text-primary-text">
                <FileText size={20} />
              </div>

              <h2 className="text-lg font-bold text-text-primary">
                Project Description
              </h2>
            </div>

            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-text-secondary">
              {project.description || "No description provided."}
            </p>
          </Card>
        </div>
      )}

      {/* Project Tasks */}
      {activeTab === "tasks" && (
        <ProjectTasks key={projectId} projectId={projectId} />
      )}

      {/* Team Members */}
      {activeTab === "members" && (
        <ProjectMembers key={projectId} projectId={projectId} />
      )}

      {/* Kanban Board */}
      {activeTab === "board" && (
        <KanbanBoard key={projectId} projectId={projectId} />
      )}
    </div>
  );
}

export default ProjectDetails;
