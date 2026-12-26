import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  MessageSquare,
  AlertCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import CommentForm from "./CommentForm.jsx";
import CommentItem from "./CommentItem.jsx";

import EmptyState from "../ui/EmptyState.jsx";
import Skeleton from "../ui/Skeleton.jsx";
import Card from "../ui/Card.jsx";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";

import {
  fetchTaskComments,
  addTaskComment,
  updateTaskComment,
  deleteTaskComment,
} from "../../features/comments/commentThunks.js";

import { fetchProjectMembers } from "../../features/members/memberThunks.js";

function TaskComments({ projectId, taskId }) {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);

  const {
    comments: allComments,
    loading,
    error,
    pagination,
    activeProjectId,
    activeTaskId,
  } = useSelector((state) => state.comments);

  const {
    members: allMembers,
    loading: memberLoading,
    error: memberError,
    activeProjectId: memberProjectId,
  } = useSelector((state) => state.members);

  const project = useSelector((state) =>
    state.projects.selectedProject?._id === projectId
      ? state.projects.selectedProject
      : state.projects.projects.find((item) => item._id === projectId),
  );

  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [memberRefreshKey, setMemberRefreshKey] = useState(0);

  const limit = 10;

  // Fetch task comments
  useEffect(() => {
    const request = dispatch(
      fetchTaskComments({
        projectId,
        taskId,
        page,
        limit,
      }),
    );

    return () => request.abort();
  }, [dispatch, projectId, taskId, page, refreshKey]);

  // Fetch members to determine current user's project role
  useEffect(() => {
    const request = dispatch(fetchProjectMembers(projectId));

    return () => request.abort();
  }, [dispatch, projectId, memberRefreshKey]);

  const comments = allComments.filter(
    (comment) => comment.projectId === projectId && comment.taskId === taskId,
  );

  // Current user's project role
  const currentRole = allMembers.find(
    (member) => member.projectId === projectId && member.userId === user?._id,
  )?.role;

  const isArchived = project?.status === "archived";

  const canComment = Boolean(
    project &&
    currentRole &&
    memberProjectId === projectId &&
    !memberLoading &&
    !memberError &&
    !isArchived,
  );

  const canEdit = (comment) => canComment && comment.authorId === user?._id;

  const canDelete = (comment) =>
    canComment && (comment.authorId === user?._id || currentRole === "owner");

  // Refresh comments
  const refreshComments = (targetPage = page) => {
    if (targetPage !== page) {
      setPage(targetPage);
    } else {
      setRefreshKey((previous) => previous + 1);
    }
  };

  // Add comment
  const handleAdd = async (data) => {
    if (!canComment) {
      return "You cannot add comments.";
    }

    try {
      await dispatch(
        addTaskComment({
          projectId,
          taskId,
          commentData: data,
        }),
      ).unwrap();

      refreshComments(1);

      return null;
    } catch (error) {
      return typeof error === "string"
        ? error
        : error?.message || "Unable to add comment.";
    }
  };

  // Edit comment
  const handleEdit = async (comment, content) => {
    if (!canEdit(comment)) {
      return "You cannot edit this comment.";
    }

    try {
      await dispatch(
        updateTaskComment({
          projectId,
          taskId,
          commentId: comment._id,
          commentData: { content },
        }),
      ).unwrap();

      refreshComments();

      return null;
    } catch (error) {
      return typeof error === "string"
        ? error
        : error?.message || "Unable to update comment.";
    }
  };

  // Delete comment
  const handleDelete = async (comment) => {
    if (!canDelete(comment)) {
      return "You cannot delete this comment.";
    }

    try {
      await dispatch(
        deleteTaskComment({
          projectId,
          taskId,
          commentId: comment._id,
        }),
      ).unwrap();

      if (comments.length === 1 && page > 1) {
        refreshComments(page - 1);
      } else {
        refreshComments();
      }

      return null;
    } catch (error) {
      return typeof error === "string"
        ? error
        : error?.message || "Unable to delete comment.";
    }
  };

  if (loading || activeProjectId !== projectId || activeTaskId !== taskId) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading comments">
        <Skeleton className="h-8 w-40" />

        {Array.from({ length: 3 }, (_, index) => (
          <Card key={index}>
            <div className="flex items-center gap-3">
              <Skeleton className="size-11 shrink-0 rounded-full" />

              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>

            <Skeleton className="mt-4 h-14 w-full" />
          </Card>
        ))}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Unable to load comments"
        description={error}
        action={<Button onClick={() => refreshComments()}>Try Again</Button>}
      />
    );
  }

  const totalComments =
    pagination?.total ?? pagination?.totalComments ?? comments.length;

  const totalPages = Math.max(1, pagination?.totalPages ?? 1);

  return (
    <section className="space-y-5">
      {/* Comments Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary-text">
            <MessageSquare size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-text-primary">
              Task Discussion
            </h2>

            <p className="text-xs text-text-secondary">
              Collaborate with your project team.
            </p>
          </div>
        </div>

        <Badge variant="primary">{totalComments} Comments</Badge>
      </div>

      {/* Comments Listing */}
      {comments.length === 0 ? (
        <Card>
          <EmptyState
            icon={MessageSquare}
            title="No comments yet"
            description="Start a discussion about this task."
          />
        </Card>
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((previous) => previous - 1)}
          >
            <ChevronLeft size={16} />
            Previous
          </Button>

          <span className="text-xs font-medium text-text-secondary">
            Page {page} of {totalPages}
          </span>

          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((previous) => previous + 1)}
          >
            Next
            <ChevronRight size={16} />
          </Button>
        </div>
      )}

      {/* Comment Form */}
      {canComment && <CommentForm onSubmit={handleAdd} />}

      {/* Membership Error */}
      {memberProjectId === projectId && memberError && (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-danger-text/20 bg-danger-bg p-4"
        >
          <div className="flex items-center gap-2 text-sm text-danger-text">
            <AlertCircle size={18} />
            Unable to verify comment permissions.
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setMemberRefreshKey((previous) => previous + 1)}
          >
            Try Again
          </Button>
        </div>
      )}

      {/* Archived Warning */}
      {isArchived && (
        <div className="flex items-start gap-3 rounded-xl border border-warning-text/20 bg-warning-bg p-4 text-sm text-warning-text">
          <AlertTriangle size={19} className="shrink-0" />
          This project is archived. Comments are read-only.
        </div>
      )}
    </section>
  );
}

export default TaskComments;
