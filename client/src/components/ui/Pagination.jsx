import { ChevronLeft, ChevronRight } from "lucide-react";

import Button from "./Button.jsx";

function Pagination({ page, pageSize, totalItems, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  const start = totalItems ? (page - 1) * pageSize + 1 : 0;

  const end = Math.min(page * pageSize, totalItems);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <p role="status" className="text-sm text-text-secondary">
        Showing {start}–{end} of {totalItems} results
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={16} />
          Previous
        </Button>

        <span className="px-2 text-sm font-medium text-text-primary">
          {page} / {totalPages}
        </span>

        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}

export default Pagination;
