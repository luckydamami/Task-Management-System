import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { ListTodo, Pencil, Plus, Save, Info } from "lucide-react";

import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";
import Select from "../ui/Select.jsx";
import Textarea from "../ui/Textarea.jsx";

import { taskSchema } from "../../features/tasks/taskValidation.js";

import {
  TASK_STATUS,
  TASK_PRIORITY,
  getTaskStatusOptions,
  TASK_PRIORITY_OPTIONS,
} from "../../constants/taskConstants.js";

function TaskForm({ task, members = [], onSubmit, onCancel }) {
  const isEditing = Boolean(task);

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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {/* Form Introduction */}
      <div className="flex items-start gap-4 rounded-2xl border border-primary-text/15 bg-primary/5 p-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-text">
          {isEditing ? <Pencil size={22} /> : <ListTodo size={24} />}
        </div>

        <div>
          <h3 className="font-bold text-text-primary">
            {isEditing ? "Update Task Information" : "Create a New Task"}
          </h3>

          <p className="mt-1 text-xs leading-relaxed text-neutral-text">
            {isEditing
              ? "Update task details, priority, status and assignment."
              : "Define your task, set its priority and assign it to a team member."}
          </p>
        </div>
      </div>

      {/* Task Title */}
      <Input
        label="Task Title"
        placeholder="e.g. Implement JWT authentication"
        startAdornment={<ListTodo size={18} />}
        error={errors.title?.message}
        required
        {...register("title")}
      />

      {/* Description */}
      <Textarea
        label="Description"
        rows={4}
        placeholder="Describe the task requirements and expected outcome..."
        error={errors.description?.message}
        {...register("description")}
      />

      {/* Status and Priority */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Status"
          error={errors.status?.message}
          required
          {...register("status")}
        >
          {getTaskStatusOptions(task?.status).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <Select
          label="Priority"
          error={errors.priority?.message}
          required
          {...register("priority")}
        >
          {TASK_PRIORITY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      {/* Assignment and Due Date */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Assign To"
          error={errors.assignedTo?.message}
          {...register("assignedTo")}
        >
          <option value="">Unassigned</option>

          {task?.assignedTo &&
            !members.some((member) => member._id === task.assignedTo) && (
              <option value={task.assignedTo}>Keep current assignee</option>
            )}

          {members.map((member) => (
            <option key={member._id} value={member._id}>
              {member.name}
            </option>
          ))}
        </Select>

        <Input
          label="Due Date"
          type="date"
          error={errors.dueDate?.message}
          {...register("dueDate")}
        />
      </div>

      {/* Information */}
      <div className="flex items-start gap-3 rounded-xl border border-border bg-background p-3">
        <Info size={18} className="shrink-0 text-primary-text" />

        <p className="text-xs leading-relaxed text-text-secondary">
          Task assignment and due date are optional. You can update them later
          according to your project permissions.
        </p>
      </div>

      {/* Form Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <Button variant="outline" disabled={isSubmitting} onClick={onCancel}>
          Cancel
        </Button>

        <Button type="submit" loading={isSubmitting}>
          {isEditing ? <Save size={18} /> : <Plus size={18} />}

          {isEditing ? "Save Changes" : "Create Task"}
        </Button>
      </div>
    </form>
  );
}

export default TaskForm;
