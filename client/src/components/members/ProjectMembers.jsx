import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { UserPlus, Users, Search, AlertTriangle } from "lucide-react";

import Button from "../ui/Button.jsx";
import Modal from "../ui/Modal.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Card from "../ui/Card.jsx";
import Input from "../ui/Input.jsx";
import Badge from "../ui/Badge.jsx";
import Skeleton from "../ui/Skeleton.jsx";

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
          await dispatch(
            addProjectMember({ projectId, memberData: data }),
          ).unwrap();
        }

        setSearch("");
      }

      closeForm();

      return null;
    } catch (error) {
      return typeof error === "string"
        ? error
        : error?.response?.data?.message ||
            error?.message ||
            "Unable to save member.";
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
  // Loading state
  if (loading || activeProjectId !== projectId) {
    return (
      <div
        role="status"
        aria-label="Loading team members"
        className="space-y-5"
      >
        <Card>
          <Skeleton className="h-7 w-48" />
          <Skeleton className="mt-3 h-4 w-64 max-w-full" />
        </Card>

        <Skeleton className="h-12 w-full" />

        <Card>
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 border-b border-border py-4 last:border-0"
            >
              <Skeleton className="size-12 shrink-0 rounded-full" />

              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32 max-w-full" />
                <Skeleton className="h-3 w-48 max-w-full" />
              </div>

              <Skeleton className="h-6 w-16" />
            </div>
          ))}
        </Card>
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
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary-text">
              <Users size={27} />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-text-primary">
                  Team Members
                </h2>

                <Badge variant="primary">{members.length}</Badge>
              </div>

              <p className="mt-1 text-sm text-text-secondary">
                Manage your project team and roles.
              </p>
            </div>
          </div>

          {canAdd && (
            <Button size="lg" onClick={handleAdd} className="w-full sm:w-auto">
              <UserPlus size={19} />
              Add Team Member
            </Button>
          )}
        </div>
      </Card>

      {/* Archived Project Warning */}
      {isArchived && (
        <div className="flex items-start gap-3 rounded-xl border border-warning-text/20 bg-warning-bg p-4 text-warning-text">
          <AlertTriangle size={20} className="shrink-0" />

          <p className="text-sm font-medium">
            This project is archived. Team management is read-only.
          </p>
        </div>
      )}

      {/* Search */}
      <Card>
        <Input
          type="search"
          aria-label="Search team members"
          placeholder="Search by name, email or role..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          startAdornment={<Search size={18} />}
        />

        <p className="mt-3 text-xs text-text-secondary">
          Showing {filteredMembers.length} of {members.length} members
        </p>
      </Card>

      {/* Members Listing */}
      {filteredMembers.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface">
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
        description={
          editingMember
            ? "Manage this member's project permissions."
            : "Add a team member to collaborate on this project."
        }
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
        <div className="space-y-5">
          <div className="flex flex-col items-center text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-danger-bg text-danger-text">
              <AlertTriangle size={30} />
            </div>

            <h3 className="mt-4 text-lg font-bold text-text-primary">
              Remove Team Member?
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              Are you sure you want to remove{" "}
              <strong className="text-text-primary">
                {removingMember?.name}
              </strong>{" "}
              from this project?
            </p>
          </div>

          <div className="rounded-xl border border-warning-text/20 bg-warning-bg p-3">
            <p className="text-xs leading-relaxed text-warning-text">
              Their assigned tasks in this project will become unassigned.
            </p>
          </div>

          {removeError && (
            <p
              role="alert"
              className="rounded-xl border border-danger-text/20 bg-danger-bg p-3 text-sm text-danger-text"
            >
              {removeError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-2">
            <Button
              variant="outline"
              size="lg"
              onClick={closeRemove}
              disabled={isRemoving}
            >
              Cancel
            </Button>

            <Button
              variant="danger"
              size="lg"
              onClick={handleRemove}
              loading={isRemoving}
            >
              {isRemoving ? "Removing..." : "Remove Member"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Remove Confirmation Modal */}
      <Modal
        isOpen={Boolean(removingMember)}
        onClose={closeRemove}
        title="Remove Member"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-bg text-danger-text">
            <AlertTriangle size={24} />
          </div>

          <p className="text-sm text-neutral-text">
            Are you sure you want to remove{" "}
            <strong>{removingMember?.name}</strong> from this project?
          </p>

          <p className="text-sm text-text-secondary">
            Their assigned tasks in this project will become unassigned.
          </p>

          {removeError && (
            <p role="alert" className="text-sm text-danger-text">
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
