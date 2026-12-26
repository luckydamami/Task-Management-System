import { TASK_STATUS } from "./taskConstants.js";

export const KANBAN_COLUMNS = [
  {
    id: TASK_STATUS.TODO,
    title: "Todo",
    color: "bg-slate-400",
    textColor: "text-text-secondary",
    background: "bg-slate-500/10",
  },
  {
    id: TASK_STATUS.IN_PROGRESS,
    title: "In Progress",
    color: "bg-primary",
    textColor: "text-primary",
    background: "bg-primary/10",
  },
  {
    id: TASK_STATUS.IN_REVIEW,
    title: "In Review",
    color: "bg-warning",
    textColor: "text-warning",
    background: "bg-warning/10",
  },
  {
    id: TASK_STATUS.COMPLETED,
    title: "Completed",
    color: "bg-success",
    textColor: "text-success",
    background: "bg-success/10",
  },
];
