import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { Plus, FolderOpen, AlertTriangle } from "lucide-react";

import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import { removeProjectComments } from "../../features/comments/commentSlice.js";
import { removeProjectMembers } from "../../features/members/memberSlice.js";
import { removeTask } from "../../features/tasks/taskSlice.js";

import ProjectCard from "../../components/projects/ProjectCard.jsx";
import ProjectForm from "../../components/projects/ProjectForm.jsx";
import ProjectFilters from "../../components/projects/ProjectFilters.jsx";

import {
  addProject,
  updateProject,
  removeProject,
} from "../../features/projects/projectSlice.js";

import { PROJECT_PAGE_SIZE } from "../../constants/projectConstants.js";

function Projects() {
  const dispatch = useDispatch();

  const projects = useSelector((state) => state.projects.projects);
  const allTasks = useSelector((state) => state.tasks.tasks);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);

  // Search and Filter
  const filteredProjects = projects.filter((project) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      project.name.toLowerCase().includes(query) ||
      (project.description || "").toLowerCase().includes(query);

    const matchesStatus = status === "all" || project.status === status;

    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredProjects.length / PROJECT_PAGE_SIZE),
  );

  const currentPage = Math.min(page, totalPages);

  const startIndex = (currentPage - 1) * PROJECT_PAGE_SIZE;

  const paginatedProjects = filteredProjects.slice(
    startIndex,
    startIndex + PROJECT_PAGE_SIZE,
  );

  // Open Create Modal
  const handleCreate = () => {
    setEditingProject(null);
    setIsFormOpen(true);
  };

  // Open Edit Modal
  const handleEdit = (project) => {
    setEditingProject(project);
    setIsFormOpen(true);
  };

  // Close Form Modal
  const closeForm = () => {
    setIsFormOpen(false);
    setEditingProject(null);
  };

  // Create or Update Project
  const handleSubmit = (data) => {
    if (editingProject) {
      dispatch(
        updateProject({
          _id: editingProject._id,
          ...data,
        }),
      );
    } else {
      dispatch(
        addProject({
          _id: crypto.randomUUID(),
          ...data,
          totalTasks: 0,
          completedTasks: 0,
          createdAt: new Date().toISOString(),
        }),
      );

      setSearch("");
      setStatus("all");
      setPage(1);
    }

    closeForm();
  };

  // Delete Project
  const handleDelete = () => {
    if (!deletingProject) return;

    const projectId = deletingProject._id;

    // Remove project comments
    dispatch(removeProjectComments(projectId));

    // Remove project tasks
    allTasks
      .filter((task) => task.projectId === projectId)
      .forEach((task) => {
        dispatch(removeTask(task._id));
      });

    // Remove project memberships
    dispatch(removeProjectMembers(projectId));

    // Remove project
    dispatch(removeProject(projectId));

    setPage(currentPage);
    setDeletingProject(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Projects</h1>

          <p className="mt-2 text-sm text-slate-500">
            Create, organize and manage your projects.
          </p>
        </div>

        <Button onClick={handleCreate}>
          <Plus size={18} />
          New Project
        </Button>
      </header>

      {/* Search and Filters */}
      <ProjectFilters
        search={search}
        status={status}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onStatusChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
      />

      {/* Project Listing */}
      {paginatedProjects.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white">
          <EmptyState
            icon={FolderOpen}
            title="No projects found"
            description={
              projects.length
                ? "Try changing your search or filters."
                : "Create your first project to get started."
            }
            action={
              projects.length ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch("");
                    setStatus("all");
                    setPage(1);
                  }}
                >
                  Clear Filters
                </Button>
              ) : (
                <Button onClick={handleCreate}>
                  <Plus size={16} />
                  Create Project
                </Button>
              )
            }
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {paginatedProjects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                onEdit={handleEdit}
                onDelete={setDeletingProject}
              />
            ))}
          </div>

          <Pagination
            page={currentPage}
            pageSize={PROJECT_PAGE_SIZE}
            totalItems={filteredProjects.length}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Create and Edit Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={closeForm}
        title={editingProject ? "Edit Project" : "Create Project"}
      >
        {isFormOpen && (
          <ProjectForm
            key={editingProject?._id || "new"}
            project={editingProject}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingProject)}
        onClose={() => setDeletingProject(null)}
        title="Delete Project"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-danger">
            <AlertTriangle size={24} />
          </div>

          <p className="text-sm text-slate-600">
            Are you sure you want to delete{" "}
            <strong>{deletingProject?.name}</strong>? This action cannot be
            undone.
          </p>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeletingProject(null)}>
              Cancel
            </Button>

            <Button variant="danger" onClick={handleDelete}>
              Delete Project
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default Projects;
