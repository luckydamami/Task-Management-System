import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";

import Button from "../ui/Button.jsx";

import { commentSchema } from "../../features/comments/commentValidation.js";

function CommentForm({ comment, onSubmit, onCancel }) {
  const inputId = useId();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(commentSchema),

    defaultValues: {
      content: comment?.content || "",
    },
  });

  const submitForm = async (data) => {
    const error = await onSubmit(data);

    if (error) {
      setError("root", {
        type: "manual",
        message: error,
      });

      return;
    }

    if (!comment) {
      reset();
    }
  };

  return (
    <form onSubmit={handleSubmit(submitForm)} className="space-y-3" noValidate>
      <label htmlFor={inputId} className="sr-only">
        Comment
      </label>

      <textarea
        id={inputId}
        rows={3}
        placeholder="Write a comment..."
        aria-invalid={Boolean(errors.content)}
        aria-describedby={errors.content ? `${inputId}-error` : undefined}
        className="w-full resize-y rounded-lg border border-control-border bg-input p-3 text-sm text-text-primary outline-none placeholder:text-placeholder focus:border-focus-ring focus:ring-2 focus:ring-focus-ring aria-invalid:border-danger-text aria-invalid:focus:ring-danger-text"
        {...register("content")}
      />

      {errors.content && (
        <p id={`${inputId}-error`} className="text-xs text-danger-text">
          {errors.content.message}
        </p>
      )}

      {errors.root && (
        <p role="alert" className="text-sm text-danger-text">
          {errors.root.message}
        </p>
      )}

      <div className="flex justify-end gap-2">
        {comment && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSubmitting}
            onClick={onCancel}
          >
            Cancel
          </Button>
        )}

        <Button
          type="submit"
          size="sm"
          loading={isSubmitting}
          disabled={isSubmitting}
        >
          {!comment && <Send size={15} />}

          {comment ? "Save Changes" : "Post Comment"}
        </Button>
      </div>
    </form>
  );
}

export default CommentForm;
