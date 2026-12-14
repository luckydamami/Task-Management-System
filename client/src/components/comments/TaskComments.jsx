import { useDispatch, useSelector } from "react-redux";
import { MessageSquare } from "lucide-react";

import CommentForm from "./CommentForm.jsx";
import CommentItem from "./CommentItem.jsx";
import EmptyState from "../ui/EmptyState.jsx";

import {
  addComment,
  updateComment,
  removeComment,
} from "../../features/comments/commentSlice.js";

function TaskComments({ projectId, taskId }) {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);

  const allComments = useSelector((state) => state.comments.comments);

  const allMembers = useSelector((state) => state.members.members);

  const project = useSelector((state) =>
    state.projects.projects.find((item) => item._id === projectId),
  );

  const comments = allComments.filter(
    (comment) => comment.projectId === projectId && comment.taskId === taskId,
  );

  const currentRole = allMembers.find(
    (member) => member.projectId === projectId && member.userId === user?._id,
  )?.role;

  const isMember = Boolean(currentRole);
  const isArchived = project?.status === "archived";

  const canComment = Boolean(project && isMember && !isArchived);

  const canEdit = (comment) => canComment && comment.authorId === user?._id;

  const canDelete = (comment) =>
    canComment && (comment.authorId === user?._id || currentRole === "owner");

  // Add Comment
  const handleAdd = (data) => {
    if (!canComment) return;

    const timestamp = new Date().toISOString();

    dispatch(
      addComment({
        _id: crypto.randomUUID(),
        projectId,
        taskId,
        authorId: user._id,
        authorName: user.name,
        content: data.content,
        createdAt: timestamp,
        updatedAt: timestamp,
      }),
    );
  };

  // Edit Comment
  const handleEdit = (comment, content) => {
    if (!canEdit(comment)) return;

    dispatch(
      updateComment({
        _id: comment._id,
        content,
        updatedAt: new Date().toISOString(),
      }),
    );
  };

  // Delete Comment
  const handleDelete = (comment) => {
    if (!canDelete(comment)) return;

    dispatch(removeComment(comment._id));
  };

  if (!isMember) {
    return (
      <p className="text-sm text-slate-500">
        Only project members can view comments.
      </p>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex items-center gap-2">
        <MessageSquare size={20} className="text-primary" />

        <h2 className="text-lg font-semibold">Comments ({comments.length})</h2>
      </div>

      {comments.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No comments yet"
          description="Start a discussion about this task."
        />
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              canEdit={canEdit(comment)}
              canDelete={canDelete(comment)}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {canComment && <CommentForm onSubmit={handleAdd} />}

      {isArchived && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
          This project is archived. Comments are read-only.
        </p>
      )}
    </section>
  );
}

export default TaskComments;
