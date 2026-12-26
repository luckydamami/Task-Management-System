import { Search, SlidersHorizontal, X } from "lucide-react";

import Card from "../ui/Card.jsx";
import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";
import Button from "../ui/Button.jsx";

import {
  TASK_STATUS_OPTIONS,
  TASK_PRIORITY_OPTIONS,
} from "../../constants/taskConstants.js";

function TaskFilters({
  search,
  status,
  priority,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onReset,
}) {
  const hasFilters = Boolean(search) || status !== "all" || priority !== "all";

  const handleReset = () => {
    if (onReset) {
      onReset();
      return;
    }

    onSearchChange("");
    onStatusChange("all");
    onPriorityChange("all");
  };

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={19} className="text-primary-text" />

          <h3 className="font-semibold text-text-primary">Search & Filters</h3>
        </div>

        {hasFilters && (
          <Button variant="outline" size="sm" onClick={handleReset}>
            <X size={15} />
            Reset Filters
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-3 xl:flex-row">
        <div className="min-w-0 flex-1">
          <Input
            type="search"
            aria-label="Search tasks"
            placeholder="Search tasks..."
            value={search}
            startAdornment={<Search size={18} />}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:w-96">
          <Select
            aria-label="Filter tasks by status"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
          >
            <option value="all">All Statuses</option>

            {TASK_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter tasks by priority"
            value={priority}
            onChange={(event) => onPriorityChange(event.target.value)}
          >
            <option value="all">All Priorities</option>

            {TASK_PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </Card>
  );
}

export default TaskFilters;
