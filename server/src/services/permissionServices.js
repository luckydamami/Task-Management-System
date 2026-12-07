import { ROLES } from "../constants/roles.js";
import ApiError from "../utils/ApiError.js";

export const assertCanAddMember = (actorRole, requestedRole) => {
  const validRoles = [ROLES.MANAGER, ROLES.MEMBER];

  if (!validRoles.includes(requestedRole)) {
    throw new ApiError(400, "Invalid membership role");
  }

  if (actorRole === ROLES.OWNER) {
    return;
  }

  if (actorRole === ROLES.MANAGER && requestedRole === ROLES.MEMBER) {
    return;
  }

  throw new ApiError(403, "You cannot add a member with this role");
};

export const assertCanRemoveMember = (actorRole, targetRole) => {
  if (targetRole === ROLES.OWNER) {
    throw new ApiError(403, "Project owner cannot be removed");
  }

  if (
    actorRole === ROLES.OWNER &&
    [ROLES.MANAGER, ROLES.MEMBER].includes(targetRole)
  ) {
    return;
  }

  if (actorRole === ROLES.MANAGER && targetRole === ROLES.MEMBER) {
    return;
  }

  throw new ApiError(403, "You cannot remove this project member");
};

export const assertCanChangeMemberRole = (actorRole, targetRole, newRole) => {
  if (actorRole !== ROLES.OWNER) {
    throw new ApiError(403, "Only the project owner can change roles");
  }

  if (targetRole === ROLES.OWNER || newRole === ROLES.OWNER) {
    throw new ApiError(403, "Project ownership cannot be changed");
  }

  if (
    ![ROLES.MANAGER, ROLES.MEMBER].includes(targetRole) ||
    ![ROLES.MANAGER, ROLES.MEMBER].includes(newRole)
  ) {
    throw new ApiError(400, "Invalid membership role");
  }
};
