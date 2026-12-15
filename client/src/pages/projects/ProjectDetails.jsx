import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";

import {
  ArrowLeft,
  FolderKanban,
  ListTodo,
  CircleCheck,
  CalendarDays,
} from "lucide-react";

import Card from "../../components/ui/Card.jsx";
import Badge from "../../components/ui/Badge.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import ProjectMembers from "../../components/members/ProjectMembers.jsx";
import KanbanBoard from "../../components/Kanban/KanbanBoard.jsx";

import StatCard from "../../components/dashboard/StatCard.jsx";
import ProjectTasks from "../../components/tasks/ProjectTasks.jsx";
import { ROUTES } from "../../constants/routes.js";

import { PROJECT_STATUS_VARIANTS } from "../../constants/projectConstants.js";

const tabs = [
  { label: "Overview", value: "overview" },
  { label: "Tasks", value: "tasks" },
  { label: "Board", value: "board" },
  { label: "Team Members", value: "members" },
];

function ProjectDetails() {
  const { projectId } = useParams();

  const project = useSelector((state) =>
    state.projects.projects.find((item) => item._id === projectId),
  );

  const [activeTab, setActiveTab] = useState("overview");

  if (!project) {
    return (
      <Card>
        <EmptyState
          icon={FolderKanban}
          title="Project not found"
          description="This project does not exist or is unavailable."
          action={
            <Link
              to={ROUTES.PROJECTS}
              className="text-sm font-medium text-primary"
            >
              Back to Projects
            </Link>
          }
        />
      </Card>
    );
  }

  const totalTasks = project.totalTasks || 0;
  const completedTasks = project.completedTasks || 0;

  const progress = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Back Link */}
      <Link
        to={ROUTES.PROJECTS}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-primary"
      >
        <ArrowLeft size={17} />
        Back to Projects
      </Link>

      {/* Project Header */}
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-bold md:text-3xl">
              {project.name}
            </h1>

            <p className="mt-2 break-words text-sm text-slate-500">
              {project.description || "No description provided"}
            </p>

            <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
              <CalendarDays size={16} />
              Created{" "}
              {new Date(project.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </div>
          </div>

          <Badge variant={PROJECT_STATUS_VARIANTS[project.status]}>
            <span className="capitalize">
              {project.status.replaceAll("-", " ")}
            </span>
          </Badge>
        </div>
      </Card>

      {/* Navigation Tabs */}
      <div className="flex gap-6 overflow-x-auto border-b border-slate-200">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            aria-pressed={activeTab === tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`whitespace-nowrap border-b-2 px-1 py-3 text-sm font-medium ${
              activeTab === tab.value
                ? "border-primary text-primary"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === "overview" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Total Tasks"
              value={totalTasks}
              icon={ListTodo}
              variant="info"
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
              icon={FolderKanban}
              variant="primary"
            />
          </div>

          <Card title="Project Overview">
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
              {project.description || "No description available"}
            </p>
          </Card>
        </>
      )}

      {/* Tasks */}
      {activeTab === "tasks" && (
        <ProjectTasks key={projectId} projectId={projectId} />
      )}

      {/* Kanban Board */}
      {activeTab === "board" && (
        <KanbanBoard key={projectId} projectId={projectId} />
      )}

      {/* Team Members */}
      {activeTab === "members" && (
        <ProjectMembers key={projectId} projectId={projectId} />
      )}
    </div>
  );
}

export default ProjectDetails;
