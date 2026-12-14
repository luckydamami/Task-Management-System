import { Search } from "lucide-react";

import { PROJECT_STATUS_OPTIONS } from "../../constants/projectConstants.js";

function ProjectFilters({ search, status, onSearchChange, onStatusChange }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      {/* Search */}
      <div className="relative flex-1">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="search"
          aria-label="Search projects"
          placeholder="Search projects..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {/* Status Filter */}
      <select
        aria-label="Filter by project status"
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-primary sm:w-48"
      >
        <option value="all">All Statuses</option>

        {PROJECT_STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default ProjectFilters;
