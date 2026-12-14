import { useState } from "react";
import Button from "../ui/Button.jsx";
import CommentForm from "./CommentForm.jsx";

export default function CommentItem({ comment, canEdit, canDelete, onEdit, onDelete }) {
  const [editing, setEditing] = useState(false);

  const saveComment = async ({ content }) => {
    await onEdit(comment, content);
    setEditing(false);
  };

  return (
    <article className="space-y-2 rounded-lg border border-slate-200 p-4 text-sm">
      <header className="flex flex-wrap items-center gap-2">
        <strong>{comment.authorName}</strong>
        <time className="text-xs text-slate-500" dateTime={comment.createdAt}>
          {new Date(comment.createdAt).toLocaleString("en-IN")}
        </time>
      </header>
      {editing && canEdit ? (
        <CommentForm
          comment={comment}
          onSubmit={saveComment}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <>
          <p className="whitespace-pre-wrap break-words">{comment.content}</p>
          {canEdit && (
            <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
              Edit
            </Button>
          )}
          {canDelete && (
            <Button size="sm" variant="ghost" onClick={() => onDelete(comment)}>
              Delete
            </Button>
          )}
        </>
      )}
    </article>
  );
}
