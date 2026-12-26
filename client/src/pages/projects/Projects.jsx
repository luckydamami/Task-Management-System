import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus, FolderOpen, AlertCircle, FolderKanban } from "lucide-react";
import toast from "react-hot-toast";

import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import Card from "../../components/ui/Card.jsx";
import Skeleton from "../../components/ui/Skeleton.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";

import ProjectCard from "../../components/projects/ProjectCard.jsx";
import ProjectForm from "../../components/projects/ProjectForm.jsx";
import ProjectFilters from "../../components/projects/ProjectFilters.jsx";

import {
  fetchProjects,
  createProject,
  editProject,
  deleteProject,
} from "../../features/projects/projectThunks.js";

import { PROJECT_PAGE_SIZE } from "../../constants/projectConstants.js";

function Projects() {
  const dispatch = useDispatch();

  const { projects, pagination, loading, mutationLoading, error } = useSelector(
    (state) => state.projects,
  );

  // Filters
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);

  // Search debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch projects from backend
  useEffect(() => {
    const params = {
      page,
      limit: PROJECT_PAGE_SIZE,
    };

    if (debouncedSearch) {
      params.search = debouncedSearch;
    }

    if (status !== "all") {
      params.status = status;
    }

    const request = dispatch(fetchProjects(params));

    return () => request.abort();
  }, [dispatch, page, debouncedSearch, status, refreshKey]);

  // Refresh project listing
  const refreshProjects = () => {
    setRefreshKey((previous) => previous + 1);
  };

  // Open create modal
  const handleCreate = () => {
    setEditingProject(null);
    setIsFormOpen(true);
  };

  // Open edit modal
  const handleEdit = (project) => {
    setEditingProject(project);
    setIsFormOpen(true);
  };

  // Close form modal
  const closeForm = () => {
    if (mutationLoading) return;

    setIsFormOpen(false);
    setEditingProject(null);
  };

  // Create or update project
  const handleSubmit = async (data) => {
    if (mutationLoading) return;

    try {
      if (editingProject) {
        await dispatch(
          editProject({
            projectId: editingProject._id,
            data,
          }),
        ).unwrap();

        toast.success("Project updated successfully");
      } else {
        await dispatch(createProject(data)).unwrap();

        toast.success("Project created successfully");

        setPage(1);
        setSearch("");
        setDebouncedSearch("");
        setStatus("all");
      }

      setIsFormOpen(false);
      setEditingProject(null);

      refreshProjects();
    } catch (error) {
      toast.error(
        typeof error === "string" ? error : "Project operation failed",
      );
    }
  };

  // Delete project
  const handleDelete = async () => {
    if (!deletingProject || mutationLoading) return;

    try {
      await dispatch(deleteProject(deletingProject._id)).unwrap();

      toast.success("Project deleted successfully");

      setDeletingProject(null);

      if (projects.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      }

      refreshProjects();
    } catch (error) {
      toast.error(
        typeof error === "string" ? error : "Unable to delete project",
      );
    }
  };

  // Server pagination
  const totalItems =
    pagination?.totalItems ??
    pagination?.totalProjects ??
    pagination?.total ??
    projects.length;

  return (
    <div className="min-w-0 space-y-6">
      {/* Page Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary-text">
            <FolderKanban size={28} />
          </div>

          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-text-primary md:text-3xl">
              Projects
            </h1>

            <p className="mt-1 text-sm text-text-secondary">
              Manage, organize and track your workspace projects.
            </p>
          </div>
        </div>

        <Button
          size="lg"
          className="w-full sm:w-auto"
          onClick={handleCreate}
          disabled={mutationLoading}
        >
          <Plus size={20} />
          New Project
        </Button>
      </header>

      {/* Search and Filters */}
      <ProjectFilters
        search={search}
        status={status}
        onSearchChange={setSearch}
        onStatusChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
      />

      {/* Loading State */}
      {loading ? (
        <div
          role="status"
          aria-label="Loading projects"
          className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3"
        >
          {Array.from({ length: PROJECT_PAGE_SIZE }, (_, index) => (
            <Card key={index}>
              <div className="flex items-center justify-between">
                <Skeleton className="size-12 rounded-xl" />
                <Skeleton className="h-6 w-20" />
              </div>

              <Skeleton className="mt-5 h-6 w-3/4" />
              <Skeleton className="mt-3 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-2/3" />

              <div className="mt-6 border-t border-border pt-4">
                <Skeleton className="h-8 w-full" />
              </div>
            </Card>
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={AlertCircle}
          title="Unable to load projects"
          description={error}
          action={<Button onClick={refreshProjects}>Try Again</Button>}
        />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No projects found"
          description="Create a project or change your filters."
          action={<Button onClick={handleCreate}>Create Project</Button>}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-text-primary">
              {search.trim() || status !== "all"
                ? "Filtered Projects"
                : "All Projects"}
            </h2>

            <span className="text-xs font-medium text-text-secondary">
              {totalItems} {totalItems === 1 ? "project" : "projects"} found
            </span>
          </div>
          {/* Project Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                onEdit={handleEdit}
                onDelete={setDeletingProject}
              />
            ))}
          </div>

          {/* Pagination */}
          <Pagination
            page={page}
            pageSize={PROJECT_PAGE_SIZE}
            totalItems={totalItems}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={closeForm}
        title={editingProject ? "Edit Project" : "Create Project"}
        size="lg"
      >
        {isFormOpen && (
          <ProjectForm
            key={editingProject?._id || "create"}
            project={editingProject}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
        )}
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={Boolean(deletingProject)}
        onClose={() => {
          if (!mutationLoading) {
            setDeletingProject(null);
          }
        }}
        title="Delete Project"
        size="sm"
      >
        <div className="space-y-5">
          <p className="text-sm text-neutral-text">
            Are you sure you want to delete{" "}
            <strong>{deletingProject?.name}</strong>? This action cannot be
            undone.
          </p>

          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              disabled={mutationLoading}
              onClick={() => setDeletingProject(null)}
            >
              Cancel
            </Button>

            <Button
              variant="danger"
              loading={mutationLoading}
              disabled={mutationLoading}
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default Projects;
