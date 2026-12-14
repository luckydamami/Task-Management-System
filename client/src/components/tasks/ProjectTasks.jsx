import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus, ListTodo, AlertTriangle } from "lucide-react";
import Button from "../ui/Button.jsx";
import Modal from "../ui/Modal.jsx";
import TaskDetails from "./TaskDetails.jsx";
import { removeTaskComments } from "../../features/comments/commentSlice.js";
import EmptyState from "../ui/EmptyState.jsx";
import Pagination from "../ui/Pagination.jsx";

import TaskForm from "./TaskForm.jsx";
import TaskTable from "./TaskTable.jsx";
import TaskFilters from "./TaskFilters.jsx";

import {
  addTask,
  updateTask,
  removeTask,
} from "../../features/tasks/taskSlice.js";

import { updateProject } from "../../features/projects/projectSlice.js";

import { TASK_STATUS, TASK_PAGE_SIZE } from "../../constants/taskConstants.js";

function ProjectTasks({ projectId }) {
  const dispatch = useDispatch();

  const allTasks = useSelector((state) => state.tasks.tasks);
  const members = useSelector((state) => state.members.members);
  const projectMembers = members
    .filter((member) => member.projectId === projectId)
    .map(({ userId, name }) => ({ _id: userId, name }));

  const project = useSelector((state) =>
    state.projects.projects.find((item) => item._id === projectId),
  );

  const projectTasks = allTasks.filter((task) => task.projectId === projectId);

  const isArchived = project?.status === "archived";

  const [search, setSearch] = useState("");
  const [viewingTaskId, setViewingTaskId] = useState(null);
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [page, setPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  // Search and Filters
  const filteredTasks = projectTasks.filter((task) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      task.title.toLowerCase().includes(query) ||
      (task.description || "").toLowerCase().includes(query);

    const matchesStatus = status === "all" || task.status === status;

    const matchesPriority = priority === "all" || task.priority === priority;

    return matchesSearch && matchesStatus && matchesPriority;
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

  // Synchronize Project Statistics
  const syncProjectStats = (updatedTasks) => {
    dispatch(
      updateProject({
        _id: projectId,

        totalTasks: updatedTasks.length,

        completedTasks: updatedTasks.filter(
          (task) => task.status === TASK_STATUS.COMPLETED,
        ).length,
      }),
    );
  };

  // Create Modal
  const handleCreate = () => {
    if (isArchived) return;

    setEditingTask(null);
    setIsFormOpen(true);
  };

  // Edit Modal
  const handleEdit = (task) => {
    if (isArchived) return;

    setEditingTask(task);
    setIsFormOpen(true);
  };

  // Close Modal
  const closeForm = () => {
    setIsFormOpen(false);
    setEditingTask(null);
  };

  // Create or Update Task
  const handleSubmit = (data) => {
    if (isArchived) return;

    const taskData = {
      ...data,

      assignedTo: data.assignedTo || null,

      dueDate: data.dueDate ? `${data.dueDate}T00:00:00.000Z` : null,

      completedAt:
        data.status === TASK_STATUS.COMPLETED
          ? editingTask?.completedAt || new Date().toISOString()
          : null,
    };

    if (editingTask) {
      const updatedTask = {
        ...editingTask,
        ...taskData,
        updatedAt: new Date().toISOString(),
      };

      dispatch(updateTask(updatedTask));

      syncProjectStats(
        projectTasks.map((task) =>
          task._id === updatedTask._id ? updatedTask : task,
        ),
      );
    } else {
      const newTask = {
        _id: crypto.randomUUID(),
        projectId,
        ...taskData,
        createdAt: new Date().toISOString(),
      };

      dispatch(addTask(newTask));

      syncProjectStats([newTask, ...projectTasks]);

      setSearch("");
      setStatus("all");
      setPriority("all");
      setPage(1);
    }

    closeForm();
  };

  // Change Task Status
  const handleStatusChange = (task, newStatus) => {
    if (isArchived || task.status === newStatus) return;

    const updatedTask = {
      ...task,

      status: newStatus,

      completedAt:
        newStatus === TASK_STATUS.COMPLETED
          ? task.completedAt || new Date().toISOString()
          : null,

      updatedAt: new Date().toISOString(),
    };

    dispatch(updateTask(updatedTask));

    syncProjectStats(
      projectTasks.map((item) => (item._id === task._id ? updatedTask : item)),
    );
  };

  // Delete Task
  const handleDelete = () => {
    if (!deletingTask || isArchived) return;

    // Remove task comments
    dispatch(removeTaskComments(deletingTask._id));

    // Remove task
    dispatch(removeTask(deletingTask._id));

    // Update project statistics
    syncProjectStats(
      projectTasks.filter((task) => task._id !== deletingTask._id),
    );

    setPage(currentPage);
    setDeletingTask(null);
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("all");
    setPriority("all");
    setPage(1);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Project Tasks</h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage and track project tasks.
          </p>
        </div>

        <Button onClick={handleCreate} disabled={isArchived}>
          <Plus size={18} />
          New Task
        </Button>
      </div>

      {isArchived && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
          This project is archived. Tasks are read-only.
        </p>
      )}

      {/* Search and Filters */}
      <TaskFilters
        search={search}
        status={status}
        priority={priority}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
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
      {paginatedTasks.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white">
          <EmptyState
            icon={ListTodo}
            title="No tasks found"
            description={
              projectTasks.length
                ? "Try changing your search or filters."
                : "Create your first task to get started."
            }
            action={
              projectTasks.length ? (
                <Button variant="outline" onClick={clearFilters}>
                  Clear Filters
                </Button>
              ) : !isArchived ? (
                <Button onClick={handleCreate}>
                  <Plus size={16} />
                  Create Task
                </Button>
              ) : null
            }
          />
        </div>
      ) : (
        <>
          <TaskTable
            tasks={paginatedTasks}
            members={projectMembers}
            onEdit={handleEdit}
            onDelete={setDeletingTask}
            onStatusChange={handleStatusChange}
            onView={(task) => setViewingTaskId(task._id)}
            readOnly={isArchived}
          />

          <Pagination
            page={currentPage}
            pageSize={TASK_PAGE_SIZE}
            totalItems={filteredTasks.length}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={closeForm}
        title={editingTask ? "Edit Task" : "Create Task"}
        size="lg"
      >
        {isFormOpen && (
          <TaskForm
            key={editingTask?._id || "new"}
            task={editingTask}
            members={projectMembers}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
        )}
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        title="Delete Task"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-danger">
            <AlertTriangle size={24} />
          </div>

          <p className="text-sm text-slate-600">
            Are you sure you want to delete{" "}
            <strong>{deletingTask?.title}</strong>? This action cannot be
            undone.
          </p>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeletingTask(null)}>
              Cancel
            </Button>

            <Button variant="danger" onClick={handleDelete}>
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
          />
        )}
      </Modal>
    </div>
  );
}

export default ProjectTasks;
