import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";

import { projectSchema } from "../../features/projects/projectValidation.js";

import {
  PROJECT_STATUS,
  PROJECT_STATUS_OPTIONS,
} from "../../constants/projectConstants.js";

function ProjectForm({ project, onSubmit, onCancel }) {
  const isEditing = Boolean(project);
  const savedDeadline = project?.endDate
    ? new Date(project.endDate).toLocaleDateString("sv-SE")
    : "";
  const [today] = useState(() => new Date().toLocaleDateString("sv-SE"));
  const earliestDeadline = project?.startDate
    ? new Date(project.startDate).toLocaleDateString("sv-SE")
    : today;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(projectSchema),

    defaultValues: {
      name: project?.name || "",
      description: project?.description || "",
      endDate: savedDeadline,
      status: project?.status || PROJECT_STATUS.PLANNING,
    },
  });

  const submitProject = ({ endDate, ...fields }) => {
    if (isEditing && endDate === savedDeadline) return onSubmit(fields);

    if (endDate && endDate < earliestDeadline) {
      setError("endDate", { message: "Deadline cannot be before the project start date" });
      return;
    }

    return onSubmit({
      ...fields,
      endDate: endDate ? new Date(`${endDate}T23:59:59.999`).toISOString() : null,
    });
  };

  return (
    <form onSubmit={handleSubmit(submitProject)} className="space-y-5" noValidate>
      <Input
        label="Project Name"
        placeholder="Enter project name"
        error={errors.name?.message}
        {...register("name")}
      />

      {/* Description */}
      <div className="space-y-1.5">
        <label
          htmlFor="project-description"
          className="block text-sm font-medium text-slate-700"
        >
          Description
        </label>

        <textarea
          id="project-description"
          rows={4}
          placeholder="Describe your project..."
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description ? "description-error" : undefined
          }
          className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-100 ${
            errors.description
              ? "border-red-500"
              : "border-slate-300 focus:border-primary"
          }`}
          {...register("description")}
        />

        {errors.description && (
          <p id="description-error" className="text-xs text-danger">
            {errors.description.message}
          </p>
        )}
      </div>

      <Input
        label="Deadline (optional)"
        type="date"
        min={earliestDeadline}
        error={errors.endDate?.message}
        {...register("endDate")}
      />

      {/* Status */}
      <div className="space-y-1.5">
        <label
          htmlFor="project-status"
          className="block text-sm font-medium text-slate-700"
        >
          Project Status
        </label>

        <select
          id="project-status"
          aria-invalid={Boolean(errors.status)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary"
          {...register("status")}
        >
          {PROJECT_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {errors.status && (
          <p className="text-xs text-danger">{errors.status.message}</p>
        )}
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>

        <Button type="submit" loading={isSubmitting}>
          {isEditing ? "Save Changes" : "Create Project"}
        </Button>
      </div>
    </form>
  );
}

export default ProjectForm;
