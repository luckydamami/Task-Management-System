import { Search, SlidersHorizontal, X } from "lucide-react";

import Card from "../ui/Card.jsx";
import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";
import Button from "../ui/Button.jsx";

import { PROJECT_STATUS_OPTIONS } from "../../constants/projectConstants.js";

function ProjectFilters({ search, status, onSearchChange, onStatusChange }) {
  const hasFilters = Boolean(search) || status !== "all";

  const handleReset = () => {
    onSearchChange("");
    onStatusChange("all");
  };

  return (
    <Card>
      <div className="mb-4 flex items-center gap-2">
        <SlidersHorizontal size={18} className="text-primary-text" />

        <h2 className="text-sm font-semibold text-text-primary">
          Search & Filters
        </h2>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="min-w-0 flex-1">
          <Input
            type="search"
            aria-label="Search projects"
            placeholder="Search projects by name..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            startAdornment={<Search size={18} />}
          />
        </div>

        {/* Status Filter */}
        <div className="w-full sm:w-48">
          <Select
            aria-label="Filter by project status"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
          >
            <option value="all">All Statuses</option>

            {PROJECT_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>

        {/* Reset Filters */}
        {hasFilters && (
          <Button variant="outline" onClick={handleReset} className="min-h-11">
            <X size={16} />
            Reset
          </Button>
        )}
      </div>
    </Card>
  );
}

export default ProjectFilters;
