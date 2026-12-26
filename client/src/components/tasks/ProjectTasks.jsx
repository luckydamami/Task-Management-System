import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  AlertCircle,
  Archive,
  CircleCheck,
  Clock,
  ListTodo,
  Plus,
  Search,
  SlidersHorizontal,
  X,
  UserPlus,
  Trash2,
  Save,
} from "lucide-react";
import Select from "../ui/Select.jsx";
import toast from "react-hot-toast";

import StatCard from "../dashboard/StatCard.jsx";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";
import Card from "../ui/Card.jsx";
import Modal from "../ui/Modal.jsx";
import Skeleton from "../ui/Skeleton.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Pagination from "../ui/Pagination.jsx";

import TaskForm from "./TaskForm.jsx";
import TaskFilters from "./TaskFilters.jsx";
import TaskTable from "./TaskTable.jsx";
import TaskDetails from "./TaskDetails.jsx";

import axiosInstance from "../../api/axiosInstance.js";
import { API_ENDPOINTS } from "../../api/endpoints.js";

import {
  fetchTasks,
  createTask,
  editTask,
  deleteTask,
  assignTask,
  changeTaskStatus,
  fetchTaskStats,
} from "../../features/tasks/taskThunks.js";

import { updateProject } from "../../features/projects/projectSlice.js";

import { removeTaskComments } from "../../features/comments/commentSlice.js";

import { TASK_PAGE_SIZE } from "../../constants/taskConstants.js";

import { canUpdateTaskStatus } from "../../utils/taskPermissions.js";

import { getApiErrorMessage } from "../../utils/apiError.js";

function ProjectTasks({ projectId }) {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);

  const project = useSelector((state) => state.projects.selectedProject);

  const {
    tasks,
    pagination,
    statistics,
    statsError,
    statsLoading,
    loading,
    mutationLoading,
    error,
  } = useSelector((state) => state.tasks);

  // Local UI states
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [viewingTaskId, setViewingTaskId] = useState(null);

  // Assignment modal
  const [assigningTask, setAssigningTask] = useState(null);
  const [assigneeId, setAssigneeId] = useState("");

  // Real project members
  const [members, setMembers] = useState([]);
  const [membersLoading, setMembersLoading] = useState(true);
  const [membersError, setMembersError] = useState(null);

  const isArchived = project?.status === "archived";

  const currentRole = members.find((member) => member._id === user?._id)?.role;
  const assignableMembers =
    currentRole === "manager"
      ? members.filter((member) => member.role === "member")
      : members;

  const canManageTasks = Boolean(
    !membersLoading &&
    !membersError &&
    project?._id === projectId &&
    !isArchived &&
    (currentRole === "owner" || currentRole === "manager"),
  );

  const canChangeStatus = (task) =>
    !membersLoading &&
    !membersError &&
    canUpdateTaskStatus({
      task,
      project,
      role: currentRole,
      userId: user?._id,
    });

  // Fetch project members
  useEffect(() => {
    const controller = new AbortController();

    const loadMembers = async () => {
      setMembersLoading(true);
      setMembersError(null);

      try {
        const response = await axiosInstance.get(
          API_ENDPOINTS.MEMBERS.BASE(projectId),
          {
            params: { limit: 100 },
            signal: controller.signal,
          },
        );

        const data = response.data;

        const list = data.data?.members || data.members || data.data;

        if (!Array.isArray(list)) {
          throw new Error("Invalid member response.");
        }

        const normalizedMembers = list.map((member) => ({
          _id: member.userId?._id || member.user?._id || member.userId,

          name:
            member.userId?.name ||
            member.user?.name ||
            member.name ||
            "Unknown user",

          role: member.role,
        }));

        if (!controller.signal.aborted) {
          setMembers(normalizedMembers);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setMembers([]);
          setMembersError(getApiErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) {
          setMembersLoading(false);
        }
      }
    };

    loadMembers();

    return () => controller.abort();
  }, [projectId, refreshKey]);

  // Search debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch tasks
  useEffect(() => {
    const params = {
      page,
      limit: TASK_PAGE_SIZE,
    };

    if (debouncedSearch) {
      params.search = debouncedSearch;
    }

    if (status !== "all") {
      params.status = status;
    }

    if (priority !== "all") {
      params.priority = priority;
    }

    const request = dispatch(fetchTasks({ projectId, params }));

    return () => request.abort();
  }, [
    dispatch,
    projectId,
    page,
    debouncedSearch,
    status,
    priority,
    refreshKey,
  ]);

  // Fetch complete project statistics
  useEffect(() => {
    const request = dispatch(fetchTaskStats(projectId));

    request
      .unwrap()
      .then((stats) => {
        const total = stats?.totalTasks ?? stats?.total;

        const completed =
          stats?.completedTasks ??
          stats?.completed ??
          stats?.byStatus?.completed;

        if (Number.isFinite(total) && Number.isFinite(completed)) {
          dispatch(
            updateProject({
              _id: projectId,
              totalTasks: total,
              completedTasks: completed,
            }),
          );
        }
      })
      .catch(() => {
        // Error state is handled by taskSlice
      });

    return () => request.abort();
  }, [dispatch, projectId, refreshKey]);

  const refreshTasks = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatus("all");
    setPriority("all");
    setPage(1);
  };

  const showError = (error) => {
    toast.error(typeof error === "string" ? error : "Task operation failed");
  };

  // Open create form
  const handleCreate = () => {
    if (!canManageTasks || mutationLoading) return;

    setEditingTask(null);
    setIsFormOpen(true);
  };

  // Open edit form
  const handleEdit = (task) => {
    if (!canManageTasks || mutationLoading) return;

    setEditingTask(task);
    setIsFormOpen(true);
  };

  // Close form
  const closeForm = () => {
    if (mutationLoading) return;

    setIsFormOpen(false);
    setEditingTask(null);
  };

  // Create / Update task
  const handleSubmit = async (data) => {
    if (!canManageTasks || mutationLoading) return;

    try {
      const payload = {
        title: data.title,
        description: data.description,
        priority: data.priority,

        dueDate: data.dueDate
          ? new Date(`${data.dueDate}T00:00:00.000Z`).toISOString()
          : null,
      };

      if (editingTask) {
        if (data.status !== editingTask.status) {
          payload.status = data.status;
        }
        if (data.assignedTo !== (editingTask.assignedTo || "")) {
          payload.assignedTo = data.assignedTo || null;
        }
        await dispatch(
          editTask({
            projectId,
            taskId: editingTask._id,
            data: payload,
          }),
        ).unwrap();

        toast.success("Task updated successfully");
      } else {
        await dispatch(
          createTask({
            projectId,

            data: {
              ...payload,
              status: data.status,
              assignedTo: data.assignedTo || null,
            },
          }),
        ).unwrap();

        toast.success("Task created successfully");

        resetFilters();
      }

      setIsFormOpen(false);
      setEditingTask(null);

      refreshTasks();
    } catch (error) {
      showError(error);
    }
  };

  // Update task status
  const handleStatusChange = async (task, newStatus) => {
    if (mutationLoading || !canChangeStatus(task) || task.status === newStatus)
      return;

    try {
      await dispatch(
        changeTaskStatus({
          projectId,
          taskId: task._id,
          data: { status: newStatus },
        }),
      ).unwrap();

      toast.success("Task status updated");

      refreshTasks();
    } catch (error) {
      showError(error);
      refreshTasks();
    }
  };

  // Open assignment modal
  const handleAssign = (task) => {
    if (!canManageTasks || mutationLoading) return;

    setAssigningTask(task);
    setAssigneeId(task.assignedTo || "");
  };

  // Assign / Unassign task
  const handleSaveAssignment = async () => {
    if (!assigningTask || !canManageTasks || mutationLoading) return;

    try {
      await dispatch(
        assignTask({
          projectId,
          taskId: assigningTask._id,

          data: {
            assignedTo: assigneeId || null,
          },
        }),
      ).unwrap();

      toast.success("Task assignment updated");

      setAssigningTask(null);
      refreshTasks();
    } catch (error) {
      showError(error);
    }
  };

  // Delete task
  const handleDelete = async () => {
    if (!deletingTask || !canManageTasks || mutationLoading) return;

    try {
      await dispatch(
        deleteTask({
          projectId,
          taskId: deletingTask._id,
        }),
      ).unwrap();

      dispatch(removeTaskComments(deletingTask._id));

      toast.success("Task deleted successfully");

      setDeletingTask(null);

      if (projectTasks.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      }

      refreshTasks();
    } catch (error) {
      showError(error);
    }
  };

  const projectTasks = tasks.filter((task) => task.projectId === projectId);

  const totalItems =
    pagination?.totalItems ??
    pagination?.totalTasks ??
    pagination?.total ??
    projectTasks.length;

  const totalTasks = statistics?.totalTasks ?? statistics?.total;
  const hasFilters = Boolean(
    search.trim() || debouncedSearch || status !== "all" || priority !== "all",
  );
  const searchPending = search.trim() !== debouncedSearch;

  const stats = [
    {
      title: "Total Tasks",
      value: totalTasks,
      icon: ListTodo,
      variant: "primary",
    },
    {
      title: "In Progress",
      value: statistics?.inProgress ?? statistics?.byStatus?.["in-progress"],
      icon: Clock,
      variant: "info",
    },
    {
      title: "Completed",
      value:
        statistics?.completedTasks ??
        statistics?.completed ??
        statistics?.byStatus?.completed,
      icon: CircleCheck,
      variant: "success",
    },
    {
      title: "Overdue",
      value: statistics?.overdueTasks ?? statistics?.overdue,
      icon: AlertCircle,
      variant: "danger",
    },
  ];

  return (
    <div className="min-w-0 space-y-6">
      <Card>
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary-text">
              <ListTodo size={26} aria-hidden="true" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold tracking-tight text-text-primary md:text-2xl">
                  Project Tasks
                </h2>
                {statsLoading ? (
                  <Skeleton className="h-6 w-10" />
                ) : (
                  !statsError &&
                  totalTasks != null && (
                    <Badge variant="primary">{totalTasks}</Badge>
                  )
                )}
              </div>
              <p className="mt-1 text-sm text-text-secondary">
                Track assignments, deadlines and progress.
              </p>
            </div>
          </div>

          <Button
            className="w-full shrink-0 sm:w-auto"
            onClick={handleCreate}
            disabled={!canManageTasks || mutationLoading}
          >
            <Plus size={18} aria-hidden="true" />
            New Task
          </Button>
        </header>
      </Card>

      {isArchived && (
        <div className="flex items-start gap-3 rounded-xl border border-warning-text/20 bg-warning-bg p-4 text-sm text-warning-text">
          <Archive size={20} className="shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">This project is archived</p>
            <p className="mt-1">
              Tasks are read-only. You can still search and filter them.
            </p>
          </div>
        </div>
      )}

      {(membersError || statsError) && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-xl border border-danger-text/20 bg-danger-bg p-4 text-sm text-danger-text"
        >
          <AlertCircle size={20} aria-hidden="true" />
          <div className="min-w-0 flex-auto space-y-1 break-words">
            {membersError && (
              <p>Unable to load project members. {membersError}</p>
            )}
            {statsError && <p>Unable to load task statistics. {statsError}</p>}
          </div>
          <Button variant="outline" size="sm" onClick={refreshTasks}>
            Retry
          </Button>
        </div>
      )}

      {/* Statistics */}
      {(statsLoading || (statistics && !statsError)) && (
        <section
          aria-label="Project task statistics"
          aria-busy={statsLoading}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {stats.map((stat) =>
            statsLoading ? (
              <Card key={stat.title}>
                <div className="flex items-center justify-between gap-3">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="size-12 rounded-xl" />
                </div>
                <Skeleton className="mt-3 h-9 w-16" />
              </Card>
            ) : (
              <StatCard key={stat.title} {...stat} value={stat.value ?? "—"} />
            ),
          )}
        </section>
      )}

      {/* Filters */}
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 font-semibold text-text-primary">
            <SlidersHorizontal
              size={19}
              className="text-primary-text"
              aria-hidden="true"
            />
            Search & Filters
          </h3>
          {hasFilters && (
            <Button variant="outline" size="sm" onClick={resetFilters}>
              <X size={15} aria-hidden="true" />
              Reset Filters
            </Button>
          )}
        </div>

        <TaskFilters
          search={search}
          status={status}
          priority={priority}
          onSearchChange={setSearch}
          onStatusChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          onPriorityChange={(value) => {
            setPriority(value);
            setPage(1);
          }}
          onReset={resetFilters}
        />

        {hasFilters && !searchPending && !loading && !error && (
          <p role="status" className="mt-4 text-xs text-text-secondary">
            Matching tasks — {totalItems}
            {totalTasks != null &&
              !statsLoading &&
              !statsError &&
              ` of ${totalTasks}`}
          </p>
        )}
      </Card>

      {/* Task Listing */}
      {loading ? (
        <Card>
          <div
            role="status"
            aria-label="Loading project tasks"
            className="divide-y divide-border"
          >
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="flex items-center gap-4 py-4">
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-48 max-w-full" />
                  <Skeleton className="h-3 w-32 max-w-full" />
                </div>
                <Skeleton className="hidden h-8 w-28 sm:block" />
                <Skeleton className="hidden h-6 w-20 lg:block" />
                <Skeleton className="h-7 w-16" />
              </div>
            ))}
          </div>
        </Card>
      ) : error ? (
        <EmptyState
          className="rounded-2xl border border-border bg-surface"
          icon={AlertCircle}
          title="Unable to load tasks"
          description={error}
          action={<Button onClick={refreshTasks}>Try Again</Button>}
        />
      ) : projectTasks.length === 0 ? (
        <EmptyState
          className="rounded-2xl border border-border bg-surface"
          icon={hasFilters ? Search : ListTodo}
          title={hasFilters ? "No matching tasks" : "No tasks yet"}
          description={
            hasFilters
              ? "Try another search or reset your filters."
              : canManageTasks
                ? "Create the first task for this project."
                : "This project has no tasks."
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={resetFilters}>
                Reset Filters
              </Button>
            ) : canManageTasks ? (
              <Button onClick={handleCreate} disabled={mutationLoading}>
                <Plus size={18} aria-hidden="true" />
                New Task
              </Button>
            ) : null
          }
        />
      ) : (
        <>
          <TaskTable
            tasks={projectTasks}
            members={members}
            onEdit={handleEdit}
            onDelete={setDeletingTask}
            onView={(task) => setViewingTaskId(task._id)}
            onAssign={handleAssign}
            onStatusChange={handleStatusChange}
            canManageTasks={canManageTasks}
            canChangeStatus={canChangeStatus}
            readOnly={isArchived || mutationLoading}
          />

          <Pagination
            page={page}
            pageSize={TASK_PAGE_SIZE}
            totalItems={totalItems}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Create / Edit Task */}
      <Modal
        isOpen={isFormOpen}
        onClose={closeForm}
        title={editingTask ? "Edit Task" : "Create Task"}
        description={
          editingTask
            ? "Manage your existing task information."
            : "Add a new task to your project."
        }
        size="lg"
      >
        {isFormOpen && (
          <TaskForm
            key={editingTask?._id || "create"}
            task={editingTask}
            members={assignableMembers}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
        )}
      </Modal>

      {/* Assignment Modal */}
      <Modal
        isOpen={Boolean(assigningTask)}
        onClose={() => {
          if (!mutationLoading) setAssigningTask(null);
        }}
        title="Assign Task"
        description="Manage task ownership."
        size="sm"
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-xl border border-primary-text/15 bg-primary/5 p-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary-text">
              <UserPlus size={21} />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-neutral-text">Selected Task</p>

              <p className="mt-1 break-words font-semibold text-text-primary">
                {assigningTask?.title}
              </p>
            </div>
          </div>

          <Select
            label="Team Member"
            value={assigneeId}
            disabled={mutationLoading}
            onChange={(event) => setAssigneeId(event.target.value)}
          >
            <option value="">Unassigned</option>

            {assigningTask?.assignedTo &&
              !assignableMembers.some(
                (member) => member._id === assigningTask.assignedTo,
              ) && (
                <option value={assigningTask.assignedTo}>
                  Keep current assignee
                </option>
              )}

            {assignableMembers.map((member) => (
              <option key={member._id} value={member._id}>
                {member.name}
              </option>
            ))}
          </Select>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              disabled={mutationLoading}
              onClick={() => setAssigningTask(null)}
            >
              Cancel
            </Button>

            <Button
              loading={mutationLoading}
              disabled={
                mutationLoading ||
                !canManageTasks ||
                assigneeId === (assigningTask?.assignedTo || "")
              }
              onClick={handleSaveAssignment}
            >
              <Save size={17} />
              Save Assignment
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={Boolean(deletingTask)}
        onClose={() => {
          if (!mutationLoading) setDeletingTask(null);
        }}
        title="Delete Task"
        description="This action cannot be undone."
        size="sm"
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-xl border border-danger-text/20 bg-danger-bg p-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-danger-bg text-danger-text">
              <Trash2 size={22} />
            </div>

            <div className="min-w-0">
              <p className="font-semibold text-danger-text">
                Permanently Delete Task
              </p>

              <p className="mt-2 break-words text-sm text-text-primary">
                {deletingTask?.title}
              </p>

              <p className="mt-2 text-xs leading-relaxed text-neutral-text">
                Are you sure you want to delete this task? This action is
                permanent.
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              disabled={mutationLoading}
              onClick={() => setDeletingTask(null)}
            >
              Cancel
            </Button>

            <Button
              variant="danger"
              loading={mutationLoading}
              disabled={!canManageTasks}
              onClick={handleDelete}
            >
              <Trash2 size={17} />
              Delete Task
            </Button>
          </div>
        </div>
      </Modal>

      {/* Task Details Modal */}
      <Modal
        isOpen={Boolean(viewingTaskId)}
        onClose={() => setViewingTaskId(null)}
        title="Task Details"
        size="xl"
      >
        {viewingTaskId && (
          <TaskDetails
            key={viewingTaskId}
            projectId={projectId}
            taskId={viewingTaskId}
            projectMembers={members}
          />
        )}
      </Modal>
    </div>
  );
}

export default ProjectTasks;
