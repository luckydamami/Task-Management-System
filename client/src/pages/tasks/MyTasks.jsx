import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  ListTodo,
  Clock,
  CircleCheck,
  AlertCircle,
  Search,
} from "lucide-react";

import StatCard from "../../components/dashboard/StatCard.jsx";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import Spinner from "../../components/ui/Spinner.jsx";

import MyTaskTable from "../../components/tasks/MyTaskTable.jsx";
import TaskDetails from "../../components/tasks/TaskDetails.jsx";

import {
  fetchMyTasks,
  changeTaskStatus,
} from "../../features/tasks/taskThunks.js";

import { fetchProjectById } from "../../features/projects/projectThunks.js";

import { getAllWorkspaceProjects } from "../../api/workspaceApi.js";

import {
  TASK_STATUS,
  TASK_STATUS_OPTIONS,
  TASK_PRIORITY_OPTIONS,
  TASK_PAGE_SIZE,
} from "../../constants/taskConstants.js";

import { getMyTaskStats, isTaskOverdue } from "../../utils/taskUtils.js";

import { getApiErrorMessage } from "../../utils/apiError.js";

const tabs = [
  { label: "All Tasks", value: "all" },
  { label: "Active", value: "active" },
  { label: "Completed", value: "completed" },
  { label: "Overdue", value: "overdue" },
];

const selectClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary";

function MyTasks() {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);

  const { myTasks, myTasksLoading, myTasksError, mutationLoading } =
    useSelector((state) => state.tasks);

  const members = useSelector((state) => state.members.members);

  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState(null);
  const [statusError, setStatusError] = useState(null);

  const [refreshKey, setRefreshKey] = useState(0);

  // Filters
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [viewingTask, setViewingTask] = useState(null);

  // Fetch assigned tasks
  useEffect(() => {
    const request = dispatch(fetchMyTasks());

    return () => request.abort();
  }, [dispatch, user?._id, refreshKey]);

  // Fetch all accessible projects
  useEffect(() => {
    const controller = new AbortController();

    const loadProjects = async () => {
      setProjectsLoading(true);
      setProjectsError(null);

      try {
        const result = await getAllWorkspaceProjects(controller.signal);

        if (!controller.signal.aborted) {
          setProjects(result);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setProjectsError(getApiErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) {
          setProjectsLoading(false);
        }
      }
    };

    loadProjects();

    return () => controller.abort();
  }, [refreshKey, user?._id]);

  // Load project details when opening task details.
  // This also supports the comment permissions module.
  const viewingProjectId = viewingTask?.projectId;

  useEffect(() => {
    if (!viewingProjectId) return;

    const request = dispatch(fetchProjectById(viewingProjectId));

    return () => request.abort();
  }, [dispatch, viewingProjectId]);

  // Personal statistics
  const statistics = getMyTaskStats(myTasks);

  const statsUnavailable = myTasksLoading || Boolean(myTasksError);

  const stats = [
    {
      title: "Assigned Tasks",
      value: statsUnavailable ? "—" : statistics.total,
      icon: ListTodo,
      variant: "primary",
    },
    {
      title: "In Progress",
      value: statsUnavailable ? "—" : statistics.inProgress,
      icon: Clock,
      variant: "info",
    },
    {
      title: "Completed",
      value: statsUnavailable ? "—" : statistics.completed,
      icon: CircleCheck,
      variant: "success",
    },
    {
      title: "Overdue",
      value: statsUnavailable ? "—" : statistics.overdue,
      icon: AlertCircle,
      variant: "danger",
    },
  ];

  // Search and filters
  const filteredTasks = myTasks.filter((task) => {
    const project = projects.find((item) => item._id === task.projectId);

    const query = search.trim().toLowerCase();

    const matchesSearch =
      task.title.toLowerCase().includes(query) ||
      (task.description || "").toLowerCase().includes(query) ||
      (project?.name || "").toLowerCase().includes(query);

    const matchesStatus = status === "all" || task.status === status;

    const matchesPriority = priority === "all" || task.priority === priority;

    const matchesProject =
      projectFilter === "all" || task.projectId === projectFilter;

    const matchesTab =
      activeTab === "all" ||
      (activeTab === "active" && task.status !== TASK_STATUS.COMPLETED) ||
      (activeTab === "completed" && task.status === TASK_STATUS.COMPLETED) ||
      (activeTab === "overdue" && isTaskOverdue(task));

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority &&
      matchesProject &&
      matchesTab
    );
  });

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredTasks.length / TASK_PAGE_SIZE),
  );

  const currentPage = Math.min(page, totalPages);

  const startIndex = (currentPage - 1) * TASK_PAGE_SIZE;

  const paginatedTasks = filteredTasks.slice(
    startIndex,
    startIndex + TASK_PAGE_SIZE,
  );

  // Check permission for status update
  const canUpdateStatus = (task) => {
    const project = projects.find((item) => item._id === task.projectId);

    return Boolean(
      user?._id &&
      project &&
      project.status !== "archived" &&
      task.assignedTo === user._id &&
      !mutationLoading,
    );
  };

  // Update task status using backend API
  const handleStatusChange = async (task, newStatus) => {
    if (
      !canUpdateStatus(task) ||
      task.status === newStatus ||
      !Object.values(TASK_STATUS).includes(newStatus)
    ) {
      return;
    }

    setStatusError(null);

    try {
      await dispatch(
        changeTaskStatus({
          projectId: task.projectId,
          taskId: task._id,
          data: {
            status: newStatus,
          },
        }),
      ).unwrap();

      // Fetch fresh assigned tasks
      setRefreshKey((previous) => previous + 1);
    } catch (error) {
      setStatusError(
        typeof error === "string"
          ? error
          : error?.message || "Unable to update task status.",
      );
    }
  };

  // Reset filters
  const clearFilters = () => {
    setActiveTab("all");
    setSearch("");
    setStatus("all");
    setPriority("all");
    setProjectFilter("all");
    setPage(1);
  };

  const loading = myTasksLoading || projectsLoading;
  const error = myTasksError || projectsError;

  return (
    <div className="min-w-0 space-y-6">
      {/* Page Header */}
      <header>
        <h1 className="text-2xl font-bold md:text-3xl">My Tasks</h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your assigned tasks across all projects.
        </p>
      </header>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </section>

      {/* Task Tabs */}
      <div className="flex gap-5 overflow-x-auto border-b border-slate-200">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            aria-pressed={activeTab === tab.value}
            onClick={() => {
              setActiveTab(tab.value);
              setStatus("all");
              setPage(1);
            }}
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

      {/* Search and Filters */}
      <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        {/* Search */}
        <div className="relative min-w-0">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            aria-label="Search my tasks"
            placeholder="Search your tasks..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary"
          />
        </div>

        {/* Status Filter */}
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className={selectClass}
        >
          <option value="all">All Statuses</option>

          {TASK_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {/* Priority Filter */}
        <select
          aria-label="Filter by priority"
          value={priority}
          onChange={(event) => {
            setPriority(event.target.value);
            setPage(1);
          }}
          className={selectClass}
        >
          <option value="all">All Priorities</option>

          {TASK_PRIORITY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {/* Project Filter */}
        <select
          aria-label="Filter by project"
          value={projectFilter}
          onChange={(event) => {
            setProjectFilter(event.target.value);
            setPage(1);
          }}
          className={selectClass}
        >
          <option value="all">All Projects</option>

          {projects.map((project) => (
            <option key={project._id} value={project._id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {/* Status Update Error */}
      {statusError && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-danger"
        >
          {statusError}
        </p>
      )}

      {/* Loading / Error / Task Listing */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <Spinner size={32} label="Loading assigned tasks..." />
        </div>
      ) : error ? (
        <EmptyState
          icon={AlertCircle}
          title="Unable to load tasks"
          description={error}
          action={
            <Button onClick={() => setRefreshKey((previous) => previous + 1)}>
              Try Again
            </Button>
          }
        />
      ) : paginatedTasks.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white">
          <EmptyState
            icon={ListTodo}
            title="No tasks found"
            description={
              myTasks.length
                ? "Try changing your search or filters."
                : "Tasks assigned to you will appear here."
            }
            action={
              myTasks.length > 0 ? (
                <Button variant="outline" onClick={clearFilters}>
                  Clear Filters
                </Button>
              ) : null
            }
          />
        </div>
      ) : (
        <>
          <MyTaskTable
            tasks={paginatedTasks}
            projects={projects}
            onView={setViewingTask}
            onStatusChange={handleStatusChange}
            canUpdateStatus={canUpdateStatus}
          />

          <Pagination
            page={currentPage}
            pageSize={TASK_PAGE_SIZE}
            totalItems={filteredTasks.length}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Task Details Modal */}
      <Modal
        isOpen={Boolean(viewingTask)}
        onClose={() => setViewingTask(null)}
        title="Task Details"
        size="xl"
      >
        {viewingTask && (
          <TaskDetails
            key={viewingTask._id}
            projectId={viewingTask.projectId}
            taskId={viewingTask._id}
            projectMembers={members
              .filter((member) => member.projectId === viewingTask.projectId)
              .map((member) => ({
                _id: member.userId,
                name: member.name,
              }))}
          />
        )}
      </Modal>
    </div>
  );
}

export default MyTasks;
