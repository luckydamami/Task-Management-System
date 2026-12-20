import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";

import { taskSchema } from "../../features/tasks/taskValidation.js";

import {
  TASK_STATUS,
  TASK_PRIORITY,
  getTaskStatusOptions,
  TASK_PRIORITY_OPTIONS,
} from "../../constants/taskConstants.js";

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-indigo-100";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

function TaskForm({ task, members = [], onSubmit, onCancel }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),

    defaultValues: {
      title: task?.title || "",
      description: task?.description || "",
      status: task?.status || TASK_STATUS.TODO,
      priority: task?.priority || TASK_PRIORITY.MEDIUM,
      assignedTo: task?.assignedTo || "",
      dueDate: task?.dueDate ? task.dueDate.slice(0, 10) : "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {/* Task Title */}
      <Input
        label="Task Title"
        placeholder="Enter task title"
        error={errors.title?.message}
        {...register("title")}
      />

      {/* Description */}
      <div>
        <label htmlFor="task-description" className={labelClass}>
          Description
        </label>

        <textarea
          id="task-description"
          rows={3}
          placeholder="Describe your task..."
          className={fieldClass}
          {...register("description")}
        />

        {errors.description && (
          <p className="mt-1 text-xs text-danger">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* Status and Priority */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="task-status" className={labelClass}>
            Status
          </label>

          <select
            id="task-status"
            className={fieldClass}
            {...register("status")}
          >
            {getTaskStatusOptions(task?.status).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {errors.status && (
            <p className="mt-1 text-xs text-danger">{errors.status.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="task-priority" className={labelClass}>
            Priority
          </label>

          <select
            id="task-priority"
            className={fieldClass}
            {...register("priority")}
          >
            {TASK_PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {errors.priority && (
            <p className="mt-1 text-xs text-danger">
              {errors.priority.message}
            </p>
          )}
        </div>
      </div>

      {/* Task Assignment */}
      <div>
        <label htmlFor="task-assignee" className={labelClass}>
          Assign To
        </label>

        <select
          id="task-assignee"
          className={fieldClass}
          {...register("assignedTo")}
        >
          <option value="">Unassigned</option>
          {task?.assignedTo && !members.some((member) => member._id === task.assignedTo) && (
            <option value={task.assignedTo}>Keep current assignee</option>
          )}

          {members.map((member) => (
            <option key={member._id} value={member._id}>
              {member.name}
            </option>
          ))}
        </select>

        {errors.assignedTo && (
          <p className="mt-1 text-xs text-danger">
            {errors.assignedTo.message}
          </p>
        )}
      </div>

      {/* Due Date */}
      <Input
        label="Due Date"
        type="date"
        error={errors.dueDate?.message}
        {...register("dueDate")}
      />

      {/* Form Actions */}
      <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>

        <Button type="submit" loading={isSubmitting}>
          {task ? "Save Changes" : "Create Task"}
        </Button>
      </div>
    </form>
  );
}

export default TaskForm;
