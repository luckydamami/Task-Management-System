import { useState } from "react";

import Button from "../ui/Button.jsx";
import CommentForm from "./CommentForm.jsx";

export default function CommentItem({
  comment,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}) {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  // Save edited comment
  const saveComment = async ({ content }) => {
    const error = await onEdit(comment, content);

    if (error) {
      return error;
    }

    setEditing(false);

    return null;
  };

  // Delete comment
  const handleDelete = async () => {
    if (deleting) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?",
    );

    if (!confirmed) return;

    setDeleting(true);
    setDeleteError(null);

    try {
      const error = await onDelete(comment);

      if (error) {
        setDeleteError(error);
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <article className="space-y-2 rounded-lg border border-slate-200 p-4 text-sm">
      {/* Author and Date */}
      <header className="flex flex-wrap items-center gap-2">
        <strong>{comment.authorName}</strong>

        <time className="text-xs text-slate-500" dateTime={comment.createdAt}>
          {new Date(comment.createdAt).toLocaleString("en-IN")}
        </time>
      </header>

      {/* Comment Content / Edit Form */}
      {editing && canEdit ? (
        <CommentForm
          comment={comment}
          onSubmit={saveComment}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <>
          <p className="whitespace-pre-wrap break-words">{comment.content}</p>

          <div className="flex items-center gap-2">
            {canEdit && (
              <Button
                size="sm"
                variant="ghost"
                disabled={deleting}
                onClick={() => setEditing(true)}
              >
                Edit
              </Button>
            )}

            {canDelete && (
              <Button
                size="sm"
                variant="ghost"
                loading={deleting}
                disabled={deleting}
                onClick={handleDelete}
              >
                Delete
              </Button>
            )}
          </div>
        </>
      )}

      {/* Delete Error */}
      {deleteError && (
        <p role="alert" className="text-sm text-danger">
          {deleteError}
        </p>
      )}
    </article>
  );
}
