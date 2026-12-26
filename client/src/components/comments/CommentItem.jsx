import { useState } from "react";

import { Pencil, Trash2, AlertCircle } from "lucide-react";

import Button from "../ui/Button.jsx";
import Modal from "../ui/Modal.jsx";
import CommentForm from "./CommentForm.jsx";

const getInitials = (name) =>
  name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("") || "U";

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

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const saveComment = async ({ content }) => {
    const error = await onEdit(comment, content);

    if (error) return error;

    setEditing(false);

    return null;
  };

  const closeDeleteModal = () => {
    if (deleting) return;

    setIsDeleteOpen(false);
    setDeleteError(null);
  };

  const handleDelete = async () => {
    if (deleting || !canDelete) return;

    setDeleting(true);
    setDeleteError(null);

    try {
      const error = await onDelete(comment);

      if (error) {
        setDeleteError(error);
      } else {
        setIsDeleteOpen(false);
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <article className="space-y-4 rounded-2xl border border-border bg-surface p-4 transition-all duration-200 hover:border-primary/20 hover:shadow-sm">
        {/* Author */}
        <header className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
            {getInitials(comment.authorName)}
          </div>

          <div className="min-w-0 flex-1">
            <p className="break-words text-sm font-semibold text-text-primary">
              {comment.authorName || "Unknown user"}
            </p>

            <time
              dateTime={comment.createdAt}
              className="mt-1 block text-xs text-text-secondary"
            >
              {new Date(comment.createdAt).toLocaleString("en-IN")}
            </time>
          </div>
        </header>

        {/* Content */}
        {editing && canEdit ? (
          <CommentForm
            comment={comment}
            onSubmit={saveComment}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <>
            <div className="rounded-xl bg-background p-3">
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-text-primary">
                {comment.content}
              </p>
            </div>

            {(canEdit || canDelete) && (
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
                {canEdit && (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={deleting}
                    onClick={() => setEditing(true)}
                  >
                    <Pencil size={15} />
                    Edit
                  </Button>
                )}

                {canDelete && (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={deleting}
                    className="text-danger hover:bg-danger/10"
                    onClick={() => {
                      setDeleteError(null);
                      setIsDeleteOpen(true);
                    }}
                  >
                    <Trash2 size={15} />
                    Delete
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </article>

      {/* Delete Confirmation */}
      <Modal
        isOpen={isDeleteOpen && canDelete}
        onClose={closeDeleteModal}
        title="Delete Comment"
        description="This action cannot be undone."
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-danger/20 bg-danger/5 p-4">
            <Trash2 size={22} className="shrink-0 text-danger" />

            <div>
              <p className="font-semibold text-danger">
                Permanently Delete Comment
              </p>

              <p className="mt-2 text-sm text-text-secondary">
                Are you sure you want to delete this comment?
              </p>
            </div>
          </div>

          {deleteError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-danger/10 p-3 text-sm text-danger"
            >
              <AlertCircle size={17} className="shrink-0" />

              {deleteError}
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              disabled={deleting}
              onClick={closeDeleteModal}
            >
              Cancel
            </Button>

            <Button
              variant="danger"
              loading={deleting}
              disabled={deleting || !canDelete}
              onClick={handleDelete}
            >
              Delete Comment
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
