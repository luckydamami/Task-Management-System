import { TASK_STATUS } from "./taskConstants.js";

export const KANBAN_COLUMNS = [
  {
    id: TASK_STATUS.TODO,
    title: "Todo",
    color: "bg-text-secondary",
    textColor: "text-neutral-text",
    background: "bg-surface-hover",
  },
  {
    id: TASK_STATUS.IN_PROGRESS,
    title: "In Progress",
    color: "bg-primary-text",
    textColor: "text-primary-text",
    background: "bg-primary/10",
  },
  {
    id: TASK_STATUS.IN_REVIEW,
    title: "In Review",
    color: "bg-warning",
    textColor: "text-warning-text",
    background: "bg-warning-bg",
  },
  {
    id: TASK_STATUS.COMPLETED,
    title: "Completed",
    color: "bg-success-text",
    textColor: "text-success-text",
    background: "bg-success-bg",
  },
];
