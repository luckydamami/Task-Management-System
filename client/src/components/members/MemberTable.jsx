import { Pencil, UserMinus, Lock } from "lucide-react";

import Badge from "../ui/Badge.jsx";

import { MEMBER_ROLE_VARIANTS } from "../../constants/memberConstants.js";

function MemberTable({
  members,
  currentRole,
  currentUserId,
  readOnly,
  onEdit,
  onRemove,
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[650px] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            {["Member", "Role", "Joined At", "Actions"].map((heading) => (
              <th key={heading} scope="col" className="px-4 py-3 font-semibold">
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {members.map((member) => {
            const isOwner = member.role === "owner";

            const canEdit = !readOnly && !isOwner && currentRole === "owner";

            const canRemove =
              !readOnly &&
              !isOwner &&
              (currentRole === "owner" ||
                (currentRole === "manager" && member.role === "member"));

            return (
              <tr key={member._id} className="hover:bg-slate-50">
                {/* Member Information */}
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-primary">
                      {member.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <p className="font-medium">
                        {member.name}

                        {member.userId === currentUserId && (
                          <span className="ml-2 text-xs text-slate-400">
                            (You)
                          </span>
                        )}
                      </p>

                      <p className="text-xs text-slate-500">{member.email}</p>
                    </div>
                  </div>
                </td>

                {/* Role */}
                <td className="px-4 py-4">
                  <Badge variant={MEMBER_ROLE_VARIANTS[member.role]}>
                    <span className="capitalize">{member.role}</span>
                  </Badge>
                </td>

                {/* Joined Date */}
                <td className="whitespace-nowrap px-4 py-4 text-slate-500">
                  {new Date(member.joinedAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </td>

                {/* Actions */}
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    {canEdit && (
                      <button
                        type="button"
                        aria-label={`Edit role of ${member.name}`}
                        onClick={() => onEdit(member)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-primary"
                      >
                        <Pencil size={17} />
                      </button>
                    )}

                    {canRemove && (
                      <button
                        type="button"
                        aria-label={`Remove ${member.name}`}
                        onClick={() => onRemove(member)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-danger"
                      >
                        <UserMinus size={17} />
                      </button>
                    )}

                    {!canEdit && !canRemove && (
                      <Lock
                        size={16}
                        className="text-slate-400"
                        aria-label="No actions available"
                      />
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default MemberTable;
