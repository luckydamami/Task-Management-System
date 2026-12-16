import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { fetchTasks, changeTaskStatus } from "../features/tasks/taskThunks.js";

import { fetchProjectMembers } from "../features/members/memberThunks.js";

import { updateProject } from "../features/projects/projectSlice.js";

import { TASK_STATUS } from "../constants/taskConstants.js";

import {
  canAccessProject,
  canUpdateTaskStatus,
} from "../utils/taskPermissions.js";

// Synchronize project statistics
const syncProjectStats = (dispatch, projectId, tasks) => {
  dispatch(
    updateProject({
      _id: projectId,

      totalTasks: tasks.length,

      completedTasks: tasks.filter(
        (task) => task.status === TASK_STATUS.COMPLETED,
      ).length,
    }),
  );
};

function useKanban(projectId) {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);

  const { tasks: allTasks, mutationLoading } = useSelector(
    (state) => state.tasks,
  );

  const {
    members: allMembers,
    loading: memberLoading,
    error: memberError,
  } = useSelector((state) => state.members);

  const project = useSelector((state) =>
    state.projects.selectedProject?._id === projectId
      ? state.projects.selectedProject
      : state.projects.projects.find((item) => item._id === projectId),
  );

  // Local request states
  const [loadResult, setLoadResult] = useState(null);
  const [isMoving, setIsMoving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const requestKey = `${projectId}:${user?._id}:${refreshKey}`;

  const loading = loadResult?.key !== requestKey;

  const error = loading ? null : loadResult?.error;
  const movingRef = useRef(false);

  // Fetch project tasks and members
  useEffect(() => {
    let active = true;

    const tasksRequest = dispatch(
      fetchTasks({
        projectId,
        all: true,
      }),
    );

    const membersRequest = dispatch(fetchProjectMembers(projectId));

    Promise.all([tasksRequest.unwrap(), membersRequest.unwrap()])
      .then(([result]) => {
        if (!active) return;

        syncProjectStats(dispatch, projectId, result.tasks);

        setLoadResult({
          key: requestKey,
          error: null,
        });
      })
      .catch((error) => {
        if (!active) return;

        setLoadResult({
          key: requestKey,
          error:
            typeof error === "string"
              ? error
              : error?.message || "Unable to load board.",
        });
      });

    return () => {
      active = false;

      tasksRequest.abort();
      membersRequest.abort();
    };
  }, [dispatch, projectId, requestKey]);
  // Project members
  const projectMembers = allMembers.filter(
    (member) => member.projectId === projectId,
  );

  // Current user's role
  const currentRole = projectMembers.find(
    (member) => member.userId === user?._id,
  )?.role;

  // Project access
  const hasAccess = Boolean(
    user?._id && canAccessProject(project, currentRole),
  );

  const isArchived = project?.status === "archived";

  const isReadOnly =
    !hasAccess ||
    isArchived ||
    isMoving ||
    mutationLoading ||
    memberLoading ||
    Boolean(memberError);

  // Project-specific tasks
  const projectTasks = hasAccess
    ? allTasks.filter((task) => task.projectId === projectId)
    : [];

  // Task movement permissions
  const canDragTask = (task) =>
    !isReadOnly &&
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

  // Move task using backend API
  const moveTask = async (taskId, newStatus) => {
    const task = projectTasks.find((item) => item._id === taskId);

    if (movingRef.current || !task || !canDragTask(task)) {
      return false;
    }

    if (!Object.values(TASK_STATUS).includes(newStatus)) {
      return false;
    }

    if (task.status === newStatus) {
      return false;
    }

    movingRef.current = true;
    setIsMoving(true);

    try {
      const updatedTask = await dispatch(
        changeTaskStatus({
          projectId,
          taskId,
          data: {
            status: newStatus,
          },
        }),
      ).unwrap();

      // Synchronize project statistics after API success
      const updatedProjectTasks = projectTasks.map((item) =>
        item._id === taskId ? updatedTask : item,
      );

      syncProjectStats(dispatch, projectId, updatedProjectTasks);

      return true;
    } finally {
      movingRef.current = false;
      setIsMoving(false);
    }
  };

  // Retry board loading
  const retry = () => {
    setRefreshKey((previous) => previous + 1);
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
    loading,
    error,
    isMoving,
    canDragTask,
    moveTask,
    retry,
  };
}

export default useKanban;
