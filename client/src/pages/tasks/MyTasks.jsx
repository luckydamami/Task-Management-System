import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  ListTodo,
  Clock,
  CircleCheck,
  AlertCircle,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import StatCard from "../../components/dashboard/StatCard.jsx";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import Card from "../../components/ui/Card.jsx";
import Input from "../../components/ui/Input.jsx";
import Select from "../../components/ui/Select.jsx";
import Skeleton from "../../components/ui/Skeleton.jsx";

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

function MyTasks() {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);

  const myTasks = useSelector((state) => state.tasks.myTasks);
  const myTasksLoading = useSelector((state) => state.tasks.myTasksLoading);
  const myTasksError = useSelector((state) => state.tasks.myTasksError);
  const mutationLoading = useSelector((state) => state.tasks.mutationLoading);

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
      <Card>
        <div className="flex items-center gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary-text sm:size-16">
            <ListTodo size={30} />
          </div>

          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold tracking-tight text-text-primary md:text-3xl">
              My Tasks
            </h1>

            <p className="mt-2 text-sm text-text-secondary">
              Manage, organize and track your assigned tasks across all
              projects.
            </p>
          </div>
        </div>
      </Card>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {myTasksLoading
          ? Array.from({ length: 4 }, (_, index) => (
              <Card key={index}>
                <Skeleton className="h-4 w-28" />
                <Skeleton className="mt-5 h-9 w-20" />
                <Skeleton className="mt-4 h-3 w-full" />
              </Card>
            ))
          : stats.map((stat) => <StatCard key={stat.title} {...stat} />)}
      </section>

      {/* Task Tabs */}
      <nav
        aria-label="Task categories"
        className="flex gap-2 overflow-x-auto rounded-xl border border-border bg-surface p-2"
      >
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
            className={`shrink-0 whitespace-nowrap rounded-lg px-4 py-3 text-sm font-semibold motion-safe:transition-colors motion-safe:duration-200 focus-visible:outline-2 focus-visible:outline-focus-ring ${
              activeTab === tab.value
                ? "bg-primary text-white shadow-sm"
                : "text-text-secondary hover:bg-primary/10 hover:text-primary-text"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Search and Filters */}
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={19} className="text-primary-text" />

            <h2 className="font-semibold text-text-primary">
              Search & Filters
            </h2>
          </div>

          {(search ||
            status !== "all" ||
            priority !== "all" ||
            projectFilter !== "all" ||
            activeTab !== "all") && (
            <Button variant="outline" size="sm" onClick={clearFilters}>
              <X size={15} />
              Reset Filters
            </Button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
          <Input
            type="search"
            aria-label="Search my tasks"
            placeholder="Search your tasks..."
            value={search}
            startAdornment={<Search size={18} />}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />

          <Select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Statuses</option>

            {TASK_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter by priority"
            value={priority}
            onChange={(event) => {
              setPriority(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Priorities</option>

            {TASK_PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter by project"
            value={projectFilter}
            onChange={(event) => {
              setProjectFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Projects</option>

            {projects.map((project) => (
              <option key={project._id} value={project._id}>
                {project.name}
              </option>
            ))}
          </Select>
        </div>

        {!loading && !error && (
          <p className="mt-4 text-xs text-text-secondary">
            Showing {filteredTasks.length} of {myTasks.length} assigned tasks
          </p>
        )}
      </Card>

      {/* Status Update Error */}
      {statusError && (
        <p
          role="alert"
          className="rounded-lg bg-danger-bg p-3 text-sm text-danger-text"
        >
          {statusError}
        </p>
      )}

      {/* Loading / Error / Task Listing */}
      {loading ? (
        <Card>
          <div
            role="status"
            aria-label="Loading assigned tasks"
            className="space-y-4"
          >
            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="flex items-center gap-4 border-b border-border py-4 last:border-0"
              >
                <Skeleton className="size-11 shrink-0 rounded-xl" />

                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-48 max-w-full" />
                  <Skeleton className="h-3 w-32 max-w-full" />
                </div>

                <Skeleton className="hidden h-7 w-24 sm:block" />
                <Skeleton className="h-7 w-16" />
              </div>
            ))}
          </div>
        </Card>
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
        <div className="rounded-2xl border border-border bg-surface">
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
