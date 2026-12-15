import { useDispatch, useSelector } from "react-redux";

import { updateTask } from "../features/tasks/taskSlice.js";

import { updateProject } from "../features/projects/projectSlice.js";

import { TASK_STATUS } from "../constants/taskConstants.js";

function useKanban(projectId) {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);

  const allTasks = useSelector((state) => state.tasks.tasks);

  const allMembers = useSelector((state) => state.members.members);

  const project = useSelector((state) =>
    state.projects.projects.find((item) => item._id === projectId),
  );

  // Current project tasks
  const projectTasks = allTasks.filter((task) => task.projectId === projectId);

  // Current project members
  const projectMembers = allMembers.filter(
    (member) => member.projectId === projectId,
  );

  // Current user's project role
  const currentRole = projectMembers.find(
    (member) => member.userId === user?._id,
  )?.role;

  const isArchived = project?.status === "archived";

  const isReadOnly = Boolean(!project || isArchived || !currentRole);

  // Check task update permission
  const canDragTask = (task) => {
    if (isReadOnly || task.projectId !== projectId) {
      return false;
    }

    if (currentRole === "owner" || currentRole === "manager") {
      return true;
    }

    return currentRole === "member" && task.assignedTo === user?._id;
  };

  // Calculate project statistics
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

  // Move task to another Kanban column
  const moveTask = (taskId, newStatus) => {
    const task = projectTasks.find((item) => item._id === taskId);

    // Validate task and permission
    if (!task || !canDragTask(task)) {
      return false;
    }

    // Validate new status
    if (!Object.values(TASK_STATUS).includes(newStatus)) {
      return false;
    }

    // Prevent unnecessary updates
    if (task.status === newStatus) {
      return false;
    }

    const timestamp = new Date().toISOString();

    // Prepare updated task
    const updatedTask = {
      ...task,

      status: newStatus,

      completedAt:
        newStatus === TASK_STATUS.COMPLETED
          ? task.completedAt || timestamp
          : null,

      updatedAt: timestamp,
    };

    // Update task in Redux
    dispatch(updateTask(updatedTask));

    // Prepare updated project tasks
    const updatedProjectTasks = projectTasks.map((item) =>
      item._id === taskId ? updatedTask : item,
    );

    // Update project statistics in Redux
    syncProjectStats(updatedProjectTasks);

    return true;
  };

  return {
    project,
    projectTasks,
    projectMembers,
    currentRole,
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
