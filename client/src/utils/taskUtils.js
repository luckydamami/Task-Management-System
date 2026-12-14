import { TASK_STATUS } from "../constants/taskConstants.js";

// Format date
export const formatTaskDate = (date) => {
  if (!date) return "No due date";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

// Check overdue task
export const isTaskOverdue = (task) => {
  if (!task.dueDate || task.status === TASK_STATUS.COMPLETED) {
    return false;
  }

  const today = new Date();

  const todayDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return task.dueDate.slice(0, 10) < todayDate;
};

// Calculate personal task statistics
export const getMyTaskStats = (tasks) => {
  return {
    total: tasks.length,

    inProgress: tasks.filter((task) => task.status === TASK_STATUS.IN_PROGRESS)
      .length,

    completed: tasks.filter((task) => task.status === TASK_STATUS.COMPLETED)
      .length,

    overdue: tasks.filter(isTaskOverdue).length,
  };
};
