export const PROJECT_STATUS = {
  PLANNING: "planning",
  IN_PROGRESS: "in-progress",
  COMPLETED: "completed",
  ON_HOLD: "on-hold",
  ARCHIVED: "archived",
};

export const PROJECT_STATUS_OPTIONS = [
  { label: "Planning", value: PROJECT_STATUS.PLANNING },
  { label: "In Progress", value: PROJECT_STATUS.IN_PROGRESS },
  { label: "Completed", value: PROJECT_STATUS.COMPLETED },
  { label: "On Hold", value: PROJECT_STATUS.ON_HOLD },
  { label: "Archived", value: PROJECT_STATUS.ARCHIVED },
];

export const PROJECT_STATUS_VARIANTS = {
  planning: "default",
  "in-progress": "info",
  completed: "success",
  "on-hold": "warning",
  archived: "default",
};

export const PROJECT_PAGE_SIZE = 6;
