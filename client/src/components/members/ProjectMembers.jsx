import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { UserPlus, Users, Search, AlertTriangle } from "lucide-react";

import Button from "../ui/Button.jsx";
import Modal from "../ui/Modal.jsx";
import EmptyState from "../ui/EmptyState.jsx";

import MemberForm from "./MemberForm.jsx";
import MemberTable from "./MemberTable.jsx";

import {
  addMember,
  updateMemberRole,
  removeMember,
} from "../../features/members/memberSlice.js";

import { updateTask } from "../../features/tasks/taskSlice.js";

import { mockUsers } from "../../constants/memberMockData.js";

function ProjectMembers({ projectId }) {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);

  const allMembers = useSelector((state) => state.members.members);

  const allTasks = useSelector((state) => state.tasks.tasks);

  const project = useSelector((state) =>
    state.projects.projects.find((item) => item._id === projectId),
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

  // Search members
  const filteredMembers = members.filter((member) => {
    const query = search.trim().toLowerCase();

    return (
      member.name.toLowerCase().includes(query) ||
      member.email.toLowerCase().includes(query) ||
      member.role.includes(query)
    );
  });

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingMember(null);
  };

  // Open Add Member modal
  const handleAdd = () => {
    if (!canAdd) return;

    setEditingMember(null);
    setIsFormOpen(true);
  };

  // Open Edit Role modal
  const handleEdit = (member) => {
    if (isArchived || currentRole !== "owner" || member.role === "owner")
      return;

    setEditingMember(member);
    setIsFormOpen(true);
  };

  // Add Member or Update Role
  const handleSubmit = (data) => {
    if (isArchived) {
      return "Archived projects cannot be modified.";
    }

    if (editingMember) {
      if (currentRole !== "owner" || editingMember.role === "owner") {
        return "You cannot update this member's role.";
      }

      dispatch(
        updateMemberRole({
          _id: editingMember._id,
          role: data.role,
        }),
      );
    } else {
      if (!canAdd) {
        return "You do not have permission to add members.";
      }

      if (currentRole === "manager" && data.role !== "member") {
        return "Managers can only add normal members.";
      }

      const existingUser = mockUsers.find((item) => item.email === data.email);

      if (!existingUser) {
        return "No registered user found with this email.";
      }

      const alreadyMember = members.some(
        (member) => member.userId === existingUser._id,
      );

      if (alreadyMember) {
        return "This user is already a project member.";
      }

      dispatch(
        addMember({
          _id: crypto.randomUUID(),
          projectId,
          userId: existingUser._id,
          name: existingUser.name,
          email: existingUser.email,
          role: data.role,
          joinedAt: new Date().toISOString(),
        }),
      );

      setSearch("");
    }

    closeForm();
    return null;
  };

  // Remove member
  const handleRemove = () => {
    if (!removingMember || isArchived) return;

    const canRemove =
      removingMember.role !== "owner" &&
      (currentRole === "owner" ||
        (currentRole === "manager" && removingMember.role === "member"));

    if (!canRemove) return;

    // Unassign this member's tasks in the current project
    const assignedTasks = allTasks.filter(
      (task) =>
        task.projectId === projectId &&
        task.assignedTo === removingMember.userId,
    );

    assignedTasks.forEach((task) => {
      dispatch(
        updateTask({
          _id: task._id,
          assignedTo: null,
          updatedAt: new Date().toISOString(),
        }),
      );
    });

    // Remove membership
    dispatch(removeMember(removingMember._id));

    setRemovingMember(null);
  };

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
            Add Member
          </Button>
        )}
      </div>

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
          onRemove={setRemovingMember}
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
            member={editingMember}
            currentRole={currentRole}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
        )}
      </Modal>

      {/* Remove Confirmation */}
      <Modal
        isOpen={Boolean(removingMember)}
        onClose={() => setRemovingMember(null)}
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

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setRemovingMember(null)}>
              Cancel
            </Button>

            <Button variant="danger" onClick={handleRemove}>
              Remove Member
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default ProjectMembers;
