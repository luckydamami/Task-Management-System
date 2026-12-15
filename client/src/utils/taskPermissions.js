import { PROJECT_ROLE } from "../constants/memberConstants.js";

// Check project access
export const canAccessProject = (project, role) => {
  return Boolean(project && Object.values(PROJECT_ROLE).includes(role));
};

// Check task status update permission
export const canUpdateTaskStatus = ({ task, project, role, userId }) => {
  if (
    !task ||
    !userId ||
    !canAccessProject(project, role) ||
    project.status === "archived" ||
    task.projectId !== project._id
  ) {
    return false;
  }

  // Owner and Manager can update any project task
  if (role === PROJECT_ROLE.OWNER || role === PROJECT_ROLE.MANAGER) {
    return true;
  }

  // Member can update only assigned tasks
  return role === PROJECT_ROLE.MEMBER && task.assignedTo === userId;
};
