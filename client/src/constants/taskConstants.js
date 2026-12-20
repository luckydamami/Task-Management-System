export const TASK_STATUS = {
  TODO: "todo",
  IN_PROGRESS: "in-progress",
  IN_REVIEW: "in-review",
  COMPLETED: "completed",
};

export const TASK_PRIORITY = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent",
};

export const TASK_STATUS_OPTIONS = [
  { label: "Todo", value: TASK_STATUS.TODO },
  { label: "In Progress", value: TASK_STATUS.IN_PROGRESS },
  { label: "In Review", value: TASK_STATUS.IN_REVIEW },
  { label: "Completed", value: TASK_STATUS.COMPLETED },
];

const nextStatuses = {
  [TASK_STATUS.TODO]: [TASK_STATUS.IN_PROGRESS],
  [TASK_STATUS.IN_PROGRESS]: [TASK_STATUS.TODO, TASK_STATUS.IN_REVIEW, TASK_STATUS.COMPLETED],
  [TASK_STATUS.IN_REVIEW]: [TASK_STATUS.IN_PROGRESS, TASK_STATUS.COMPLETED],
  [TASK_STATUS.COMPLETED]: [TASK_STATUS.IN_PROGRESS],
};

export const getTaskStatusOptions = (current) => {
  if (!current) return TASK_STATUS_OPTIONS;
  return TASK_STATUS_OPTIONS.filter(({ value }) =>
    value === current || nextStatuses[current]?.includes(value)
  );
};

export const TASK_PRIORITY_OPTIONS = [
  { label: "Low", value: TASK_PRIORITY.LOW },
  { label: "Medium", value: TASK_PRIORITY.MEDIUM },
  { label: "High", value: TASK_PRIORITY.HIGH },
  { label: "Urgent", value: TASK_PRIORITY.URGENT },
];

export const TASK_STATUS_VARIANTS = {
  todo: "default",
  "in-progress": "info",
  "in-review": "warning",
  completed: "success",
};

export const TASK_PRIORITY_VARIANTS = {
  low: "default",
  medium: "info",
  high: "warning",
  urgent: "danger",
};

export const TASK_PAGE_SIZE = 8;
