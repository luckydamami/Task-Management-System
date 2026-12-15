import { useDispatch, useSelector } from "react-redux";

import { updateTask } from "../features/tasks/taskSlice.js";

import { updateProject } from "../features/projects/projectSlice.js";

import { TASK_STATUS } from "../constants/taskConstants.js";

import {
  canAccessProject,
  canUpdateTaskStatus,
} from "../utils/taskPermissions.js";

function useKanban(projectId) {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);

  const allTasks = useSelector((state) => state.tasks.tasks);

  const allMembers = useSelector((state) => state.members.members);

  const project = useSelector((state) =>
    state.projects.projects.find((item) => item._id === projectId),
  );

  // Project members
  const projectMembers = allMembers.filter(
    (member) => member.projectId === projectId,
  );

  // Current user's project role
  const currentRole = projectMembers.find(
    (member) => member.userId === user?._id,
  )?.role;

  const hasAccess = Boolean(
    user?._id && canAccessProject(project, currentRole),
  );

  const isArchived = project?.status === "archived";

  const isReadOnly = !hasAccess || isArchived;

  // Project tasks
  const projectTasks = hasAccess
    ? allTasks.filter((task) => task.projectId === projectId)
    : [];

  // Task permission
  const canDragTask = (task) =>
    canUpdateTaskStatus({
      task,
      project,
      role: currentRole,
      userId: user?._id,
    });

  // Project statistics
  const totalTasks = projectTasks.length;

  const completedTasks = projectTasks.filter(
    (task) => task.status === TASK_STATUS.COMPLETED,
  ).length;

  const progress = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  // Synchronize project statistics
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

  // Move task
  const moveTask = (taskId, newStatus) => {
    const task = projectTasks.find((item) => item._id === taskId);

    if (!task || !canDragTask(task)) {
      return false;
    }

    if (!Object.values(TASK_STATUS).includes(newStatus)) {
      return false;
    }

    if (task.status === newStatus) {
      return false;
    }

    const timestamp = new Date().toISOString();

    const updatedTask = {
      ...task,
      status: newStatus,

      completedAt:
        newStatus === TASK_STATUS.COMPLETED
          ? task.completedAt || timestamp
          : null,

      updatedAt: timestamp,
    };

    dispatch(updateTask(updatedTask));

    const updatedProjectTasks = projectTasks.map((item) =>
      item._id === taskId ? updatedTask : item,
    );

    syncProjectStats(updatedProjectTasks);

    return true;
  };

  return {
    project,
    projectTasks,
    projectMembers,
    currentRole,
    hasAccess,
    isArchived,
    isReadOnly,
    totalTasks,
    completedTasks,
    progress,
    canDragTask,
    moveTask,
  };
}

export default useKanban;
