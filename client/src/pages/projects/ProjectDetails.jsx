import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import KanbanBoard from "../../components/Kanban/KanbanBoard.jsx";
import {
  ArrowLeft,
  ListTodo,
  CircleCheck,
  ChartNoAxesCombined,
  AlertCircle,
} from "lucide-react";

import Card from "../../components/ui/Card.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Spinner from "../../components/ui/Spinner.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";

import StatCard from "../../components/dashboard/StatCard.jsx";
import ProjectTasks from "../../components/tasks/ProjectTasks.jsx";
import ProjectMembers from "../../components/members/ProjectMembers.jsx";

import { fetchProjectById } from "../../features/projects/projectThunks.js";

import { PROJECT_STATUS_VARIANTS } from "../../constants/projectConstants.js";

import { ROUTES } from "../../constants/routes.js";

const tabs = [
  { label: "Overview", value: "overview" },
  { label: "Tasks", value: "tasks" },
  { label: "Board", value: "board" },
  { label: "Team Members", value: "members" },
];

function ProjectDetails() {
  const { projectId } = useParams();

  const dispatch = useDispatch();

  const { selectedProject, detailLoading, detailError } = useSelector(
    (state) => state.projects,
  );

  const [activeTab, setActiveTab] = useState("overview");
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch individual project
  useEffect(() => {
    const request = dispatch(fetchProjectById(projectId));

    return () => request.abort();
  }, [dispatch, projectId, refreshKey]);

  const project = selectedProject?._id === projectId ? selectedProject : null;

  // Loading
  if (detailLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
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
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  // Project statistics
  const totalTasks = project.totalTasks ?? 0;
  const completedTasks = project.completedTasks ?? 0;

  const progress = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  return (
    <div className="min-w-0 space-y-6">
      {/* Back Link */}
      <Link
        to={ROUTES.PROJECTS}
        className="inline-flex items-center gap-2 text-sm font-medium text-primary"
      >
        <ArrowLeft size={17} />
        Back to Projects
      </Link>

      {/* Project Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold md:text-3xl">
            {project.name}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your project and track its progress.
          </p>
        </div>

        <Badge variant={PROJECT_STATUS_VARIANTS[project.status]}>
          <span className="capitalize">
            {project.status.replaceAll("-", " ")}
          </span>
        </Badge>
      </header>

      {/* Tabs */}
      <div className="flex gap-6 overflow-x-auto border-b border-slate-200">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              if (tab.value === "overview" && activeTab !== "overview") {
                setRefreshKey((previous) => previous + 1);
              }
              setActiveTab(tab.value);
            }}
            className={`whitespace-nowrap border-b-2 px-1 py-3 text-sm font-medium ${
              activeTab === tab.value
                ? "border-primary text-primary"
                : "border-transparent text-slate-500"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === "overview" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Total Tasks"
              value={totalTasks}
              icon={ListTodo}
              variant="primary"
            />

            <StatCard
              title="Completed Tasks"
              value={completedTasks}
              icon={CircleCheck}
              variant="success"
            />

            <StatCard
              title="Project Progress"
              value={`${progress}%`}
              icon={ChartNoAxesCombined}
              variant="info"
            />
          </div>

          <Card title="Project Description">
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
              {project.description || "No description provided."}
            </p>
          </Card>
        </div>
      )}

      {/* Project Tasks */}
      {activeTab === "tasks" && (
        <ProjectTasks key={projectId} projectId={projectId} />
      )}

      {/* Project Team Members */}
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
