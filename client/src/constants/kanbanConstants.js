import { TASK_STATUS } from "./taskConstants.js";

export const KANBAN_COLUMNS = [
  {
    id: TASK_STATUS.TODO,
    title: "Todo",
    color: "bg-slate-400",
  },
  {
    id: TASK_STATUS.IN_PROGRESS,
    title: "In Progress",
    color: "bg-indigo-500",
  },
  {
    id: TASK_STATUS.IN_REVIEW,
    title: "In Review",
    color: "bg-amber-500",
  },
  {
    id: TASK_STATUS.COMPLETED,
    title: "Completed",
    color: "bg-green-500",
  },
];
