import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  FolderKanban,
  FolderPlus,
  Pencil,
  Check,
  Plus,
  Info,
} from "lucide-react";

import Input from "../ui/Input.jsx";
import Textarea from "../ui/Textarea.jsx";
import Select from "../ui/Select.jsx";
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
    if (isEditing && endDate === savedDeadline) {
      return onSubmit(fields);
    }

    if (endDate && endDate < earliestDeadline) {
      setError("endDate", {
        message: "Deadline cannot be before the project start date",
      });
      return;
    }

    return onSubmit({
      ...fields,
      endDate: endDate
        ? new Date(`${endDate}T23:59:59.999`).toISOString()
        : null,
    });
  };

  return (
    <form
      onSubmit={handleSubmit(submitProject)}
      className="space-y-6"
      noValidate
    >
      {/* Form Introduction */}
      <div className="flex items-center gap-4 rounded-xl border border-primary-text/10 bg-primary/5 p-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-text">
          {isEditing ? <Pencil size={23} /> : <FolderPlus size={25} />}
        </div>

        <div>
          <h3 className="text-sm font-bold text-text-primary">
            {isEditing ? "Update Project Details" : "Start a New Project"}
          </h3>

          <p className="mt-1 text-xs leading-relaxed text-neutral-text">
            {isEditing
              ? "Modify your existing project information."
              : "Organize your work and collaborate with your team."}
          </p>
        </div>
      </div>

      {/* Project Information */}
      <div className="space-y-5">
        <Input
          label="Project Name"
          placeholder="e.g. E-commerce Application"
          startAdornment={<FolderKanban size={18} />}
          error={errors.name?.message}
          disabled={isSubmitting}
          required
          {...register("name")}
        />

        <Textarea
          label="Description"
          placeholder="Describe your project, its goals and requirements..."
          rows={4}
          error={errors.description?.message}
          disabled={isSubmitting}
          {...register("description")}
        />

        {/* Deadline and Status */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Deadline (optional)"
            type="date"
            min={earliestDeadline}
            error={errors.endDate?.message}
            disabled={isSubmitting}
            {...register("endDate")}
          />

          <Select
            label="Project Status"
            error={errors.status?.message}
            disabled={isSubmitting}
            required
            {...register("status")}
          >
            {PROJECT_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Information */}
      <div className="flex items-start gap-3 rounded-xl border border-border bg-background p-3">
        <Info size={17} className="mt-0.5 shrink-0 text-primary-text" />

        <p className="text-xs leading-relaxed text-text-secondary">
          {isEditing
            ? "Your changes will be saved to the existing project."
            : "After creating a project, you can add team members and start assigning tasks."}
        </p>
      </div>

      {/* Form Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <Button
          variant="outline"
          size="lg"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>

        <Button type="submit" size="lg" loading={isSubmitting}>
          {!isSubmitting &&
            (isEditing ? <Check size={18} /> : <Plus size={18} />)}

          {isSubmitting
            ? "Saving..."
            : isEditing
              ? "Save Changes"
              : "Create Project"}
        </Button>
      </div>
    </form>
  );
}

export default ProjectForm;
