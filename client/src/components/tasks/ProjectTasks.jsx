import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus, ListTodo, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

import Button from "../ui/Button.jsx";
import Modal from "../ui/Modal.jsx";
import Spinner from "../ui/Spinner.jsx";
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
  const assignableMembers = currentRole === "manager"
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

        setPage(1);
        setSearch("");
        setDebouncedSearch("");
        setStatus("all");
        setPriority("all");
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

  return (
    <div className="min-w-0 space-y-5">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Project Tasks</h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage your project tasks.
          </p>
        </div>

        <Button
          onClick={handleCreate}
          disabled={!canManageTasks || mutationLoading}
        >
          <Plus size={18} />
          New Task
        </Button>
      </header>

      {isArchived && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
          This project is archived. Tasks are read-only.
        </p>
      )}

      {membersError && (
        <div className="space-y-2 rounded-lg bg-red-50 p-3 text-sm text-danger">
          <p>{membersError}</p>

          <Button size="sm" onClick={refreshTasks}>
            Retry
          </Button>
        </div>
      )}

      {/* Statistics */}
      {statsLoading ? (
        <p className="text-sm text-slate-500">Loading task statistics...</p>
      ) : statsError ? (
        <p className="text-sm text-danger">{statsError}</p>
      ) : (
        statistics && (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              {
                label: "Total Tasks",
                value: statistics.totalTasks ?? statistics.total,
              },
              {
                label: "Completed",
                value:
                  statistics.completedTasks ??
                  statistics.completed ??
                  statistics.byStatus?.completed,
              },
              {
                label: "In Progress",
                value:
                  statistics.inProgress ?? statistics.byStatus?.["in-progress"],
              },
              {
                label: "Overdue",
                value: statistics.overdueTasks ?? statistics.overdue,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <p className="text-xs text-slate-500">{item.label}</p>

                <p className="mt-2 text-2xl font-bold">{item.value ?? "—"}</p>
              </div>
            ))}
          </div>
        )
      )}

      {/* Filters */}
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
      />

      {/* Task Listing */}
      {loading ? (
        <div className="flex min-h-48 items-center justify-center">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <EmptyState
          icon={AlertCircle}
          title="Unable to load tasks"
          description={error}
          action={<Button onClick={refreshTasks}>Try Again</Button>}
        />
      ) : projectTasks.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title="No tasks found"
          description="Create a task or change your filters."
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
        size="sm"
      >
        <div className="space-y-4">
          <select
            aria-label="Assign task to member"
            value={assigneeId}
            disabled={mutationLoading}
            onChange={(event) => setAssigneeId(event.target.value)}
            className="w-full rounded-lg border border-slate-300 p-3 text-sm"
          >
            <option value="">Unassigned</option>
            {assigningTask?.assignedTo && !assignableMembers.some((member) => member._id === assigningTask.assignedTo) && (
              <option value={assigningTask.assignedTo}>Keep current assignee</option>
            )}

            {assignableMembers.map((member) => (
              <option key={member._id} value={member._id}>
                {member.name}
              </option>
            ))}
          </select>

          <Button
            className="w-full"
            loading={mutationLoading}
            disabled={mutationLoading || !canManageTasks || assigneeId === (assigningTask?.assignedTo || "")}
            onClick={handleSaveAssignment}
          >
            Save Assignment
          </Button>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={Boolean(deletingTask)}
        onClose={() => {
          if (!mutationLoading) setDeletingTask(null);
        }}
        title="Delete Task"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete{" "}
            <strong>{deletingTask?.title}</strong>?
          </p>

          <div className="flex justify-end gap-2">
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
              disabled={mutationLoading || !canManageTasks}
              onClick={handleDelete}
            >
              Delete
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
