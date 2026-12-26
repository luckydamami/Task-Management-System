import {
  Pencil,
  UserMinus,
  Lock,
  ShieldCheck,
  CalendarDays,
} from "lucide-react";

import Badge from "../ui/Badge.jsx";

import { MEMBER_ROLE_VARIANTS } from "../../constants/memberConstants.js";

const avatarStyles = {
  owner: "bg-purple-100 text-purple-700",
  manager: "bg-primary/10 text-primary",
  member: "bg-secondary/10 text-teal-700",
};

const getInitials = (name) =>
  name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("") || "U";

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Not available";

function MemberIdentity({ member, currentUserId }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div
        className={`flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
          avatarStyles[member.role] || avatarStyles.member
        }`}
      >
        {getInitials(member.name)}
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="break-words font-semibold text-text-primary">
            {member.name}
          </p>

          {member.userId === currentUserId && (
            <Badge variant="accent">You</Badge>
          )}
        </div>

        <p className="mt-1 break-all text-xs text-text-secondary">
          {member.email}
        </p>
      </div>
    </div>
  );
}

function MemberRole({ role }) {
  return (
    <Badge variant={MEMBER_ROLE_VARIANTS[role] || "default"}>
      <ShieldCheck size={13} />
      <span className="capitalize">{role}</span>
    </Badge>
  );
}

function MemberActions({ member, currentRole, readOnly, onEdit, onRemove }) {
  const isOwner = member.role === "owner";

  const canEdit = !readOnly && !isOwner && currentRole === "owner";

  const canRemove =
    !readOnly &&
    !isOwner &&
    (currentRole === "owner" ||
      (currentRole === "manager" && member.role === "member"));

  return (
    <div className="flex items-center gap-2">
      {canEdit && (
        <button
          type="button"
          title="Edit role"
          aria-label={`Edit role of ${member.name}`}
          onClick={() => onEdit(member)}
          className="rounded-lg p-2.5 text-text-secondary transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
        >
          <Pencil size={17} />
        </button>
      )}

      {canRemove && (
        <button
          type="button"
          title="Remove member"
          aria-label={`Remove ${member.name}`}
          onClick={() => onRemove(member)}
          className="rounded-lg p-2.5 text-text-secondary transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-2 focus-visible:outline-danger"
        >
          <UserMinus size={17} />
        </button>
      )}

      {!canEdit && !canRemove && (
        <div className="flex items-center gap-1.5 text-xs text-text-secondary">
          <Lock size={14} />
          <span>Protected</span>
        </div>
      )}
    </div>
  );
}

function MemberTable({
  members,
  currentRole,
  currentUserId,
  readOnly,
  onEdit,
  onRemove,
}) {
  const actionProps = {
    currentRole,
    readOnly,
    onEdit,
    onRemove,
  };

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto rounded-2xl border border-border bg-surface md:block">
        <table className="w-full min-w-[650px] text-left text-sm">
          <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-text-secondary">
            <tr>
              {["Member", "Role", "Joined At", "Actions"].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-5 py-4 font-semibold"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {members.map((member) => (
              <tr
                key={member._id}
                className="transition-colors duration-200 hover:bg-primary/5"
              >
                <td className="px-5 py-4">
                  <MemberIdentity
                    member={member}
                    currentUserId={currentUserId}
                  />
                </td>

                <td className="px-5 py-4">
                  <MemberRole role={member.role} />
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-text-secondary">
                  {formatDate(member.joinedAt)}
                </td>

                <td className="px-5 py-4">
                  <MemberActions member={member} {...actionProps} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Member Cards */}
      <div className="space-y-3 md:hidden">
        {members.map((member) => (
          <article
            key={member._id}
            className="space-y-4 rounded-2xl border border-border bg-surface p-4"
          >
            <MemberIdentity member={member} currentUserId={currentUserId} />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <MemberRole role={member.role} />

              <div className="flex items-center gap-2 text-xs text-text-secondary">
                <CalendarDays size={15} />
                {formatDate(member.joinedAt)}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-3">
              <span className="text-xs font-medium text-text-secondary">
                Actions
              </span>

              <MemberActions member={member} {...actionProps} />
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

export default MemberTable;
