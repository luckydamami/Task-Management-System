import { Search } from "lucide-react";

import {
  TASK_STATUS_OPTIONS,
  TASK_PRIORITY_OPTIONS,
} from "../../constants/taskConstants.js";

const selectClass =
  "rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary";

function TaskFilters({
  search,
  status,
  priority,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
}) {
  return (
    <div className="flex flex-col gap-3 xl:flex-row">
      <div className="relative flex-1">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="search"
          aria-label="Search tasks"
          placeholder="Search tasks..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary"
        />
      </div>

      {/* Status Filter */}
      <select
        aria-label="Filter tasks by status"
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        className={selectClass}
      >
        <option value="all">All Statuses</option>

        {TASK_STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {/* Priority Filter */}
      <select
        aria-label="Filter tasks by priority"
        value={priority}
        onChange={(event) => onPriorityChange(event.target.value)}
        className={selectClass}
      >
        <option value="all">All Priorities</option>

        {TASK_PRIORITY_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default TaskFilters;
