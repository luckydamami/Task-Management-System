import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { UserPlus, Users, Search, AlertTriangle } from "lucide-react";

import Button from "../ui/Button.jsx";
import Modal from "../ui/Modal.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Spinner from "../ui/Spinner.jsx";

import { addMemberApi } from "../../api/memberApi.js";
import MemberForm from "./MemberForm.jsx";
import MemberTable from "./MemberTable.jsx";

import {
  fetchProjectMembers,
  addProjectMember,
  updateProjectMemberRole,
  removeProjectMember,
} from "../../features/members/memberThunks.js";

function ProjectMembers({ projectId }) {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);

  const {
    members: allMembers,
    loading,
    error,
    activeProjectId,
  } = useSelector((state) => state.members);

  const project = useSelector((state) =>
    state.projects.selectedProject?._id === projectId
      ? state.projects.selectedProject
      : state.projects.projects.find((item) => item._id === projectId),
  );

  // Project-specific members
  const members = allMembers.filter((member) => member.projectId === projectId);

  // Current user's project role
  const currentRole = members.find(
    (member) => member.userId === user?._id,
  )?.role;

  const isArchived = project?.status === "archived";

  const canAdd = !isArchived && ["owner", "manager"].includes(currentRole);

  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [removingMember, setRemovingMember] = useState(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const [removeError, setRemoveError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch project members
  useEffect(() => {
    const request = dispatch(fetchProjectMembers(projectId));

    return () => request.abort();
  }, [dispatch, projectId, refreshKey]);

  // Search members
  const filteredMembers = members.filter((member) => {
    const query = search.trim().toLowerCase();

    return (
      member.name.toLowerCase().includes(query) ||
      member.email.toLowerCase().includes(query) ||
      member.role.includes(query)
    );
  });

  // Close form modal
  const closeForm = () => {
    setIsFormOpen(false);
    setEditingMember(null);
  };

  // Open add-member modal
  const handleAdd = () => {
    if (!canAdd) return;

    setEditingMember(null);
    setIsFormOpen(true);
  };

  // Open edit-role modal
  const handleEdit = (member) => {
    if (isArchived || currentRole !== "owner" || member.role === "owner") {
      return;
    }

    setEditingMember(member);
    setIsFormOpen(true);
  };

  // Add Member or Update Role
  const handleSubmit = async (data) => {
    if (isArchived) {
      return "Archived projects cannot be modified.";
    }

    try {
      if (editingMember) {
        if (currentRole !== "owner" || editingMember.role === "owner") {
          return "You cannot update this member's role.";
        }

        await dispatch(
          updateProjectMemberRole({
            projectId,
            memberId: editingMember._id,
            role: data.role,
          }),
        ).unwrap();
      } else {
        if (!canAdd) {
          return "You do not have permission to add members.";
        }

        if (currentRole === "manager" && data.role !== "member") {
          return "Managers can only add normal members.";
        }

        if (data.password) {
          await addMemberApi(projectId, data);
          setRefreshKey((previous) => previous + 1);
        } else {
          await dispatch(addProjectMember({ projectId, memberData: data })).unwrap();
        }

        setSearch("");
      }

      closeForm();

      return null;
    } catch (error) {
      return typeof error === "string"
        ? error
        : error?.response?.data?.message || error?.message || "Unable to save member.";
    }
  };

  // Close remove modal
  const closeRemove = () => {
    if (isRemoving) return;

    setRemovingMember(null);
    setRemoveError(null);
  };

  // Remove member
  const handleRemove = async () => {
    if (!removingMember || isArchived || isRemoving) {
      return;
    }

    const canRemove =
      removingMember.role !== "owner" &&
      (currentRole === "owner" ||
        (currentRole === "manager" && removingMember.role === "member"));

    if (!canRemove) {
      setRemoveError("You do not have permission to remove this member.");

      return;
    }

    setIsRemoving(true);
    setRemoveError(null);

    try {
      await dispatch(
        removeProjectMember({
          projectId,
          memberId: removingMember._id,
        }),
      ).unwrap();

      setRemovingMember(null);
    } catch (error) {
      setRemoveError(
        typeof error === "string"
          ? error
          : error?.message || "Unable to remove member.",
      );
    } finally {
      setIsRemoving(false);
    }
  };

  // Loading state
  if (loading || activeProjectId !== projectId) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Unable to load members"
        description={error}
        action={
          <Button onClick={() => setRefreshKey((previous) => previous + 1)}>
            Try Again
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">
            Team Members ({members.length})
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage your project team and roles.
          </p>
        </div>

        {canAdd && (
          <Button onClick={handleAdd}>
            <UserPlus size={18} />
            Add Team Member
          </Button>
        )}
      </div>

      {/* Archived Project Warning */}
      {isArchived && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
          This project is archived. Team management is read-only.
        </p>
      )}

      {/* Search */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="search"
          aria-label="Search team members"
          placeholder="Search members..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary"
        />
      </div>

      {/* Members Listing */}
      {filteredMembers.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white">
          <EmptyState
            icon={Users}
            title="No members found"
            description={
              search
                ? "Try a different search."
                : "Project members will appear here."
            }
          />
        </div>
      ) : (
        <MemberTable
          members={filteredMembers}
          currentRole={currentRole}
          currentUserId={user?._id}
          readOnly={isArchived}
          onEdit={handleEdit}
          onRemove={(member) => {
            setRemoveError(null);
            setRemovingMember(member);
          }}
        />
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={closeForm}
        title={editingMember ? "Update Member Role" : "Add Team Member"}
      >
        {isFormOpen && (
          <MemberForm
            key={editingMember?._id || "new"}
            projectId={projectId}
            member={editingMember}
            currentRole={currentRole}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
        )}
      </Modal>

      {/* Remove Confirmation Modal */}
      <Modal
        isOpen={Boolean(removingMember)}
        onClose={closeRemove}
        title="Remove Member"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-danger">
            <AlertTriangle size={24} />
          </div>

          <p className="text-sm text-slate-600">
            Are you sure you want to remove{" "}
            <strong>{removingMember?.name}</strong> from this project?
          </p>

          <p className="text-sm text-slate-500">
            Their assigned tasks in this project will become unassigned.
          </p>

          {removeError && (
            <p role="alert" className="text-sm text-danger">
              {removeError}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={closeRemove}
              disabled={isRemoving}
            >
              Cancel
            </Button>

            <Button
              variant="danger"
              onClick={handleRemove}
              loading={isRemoving}
              disabled={isRemoving}
            >
              Remove Member
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default ProjectMembers;
