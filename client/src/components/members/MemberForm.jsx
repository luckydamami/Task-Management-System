import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";

import {
  addMemberSchema,
  updateMemberRoleSchema,
} from "../../features/members/memberValidation.js";

import { MEMBER_ROLE_OPTIONS } from "../../constants/memberConstants.js";

function MemberForm({ member, currentRole, onSubmit, onCancel }) {
  const isEditing = Boolean(member);

  const roleOptions = MEMBER_ROLE_OPTIONS.filter(
    (option) => currentRole === "owner" || option.value === "member",
  );

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(isEditing ? updateMemberRoleSchema : addMemberSchema),

    defaultValues: isEditing
      ? { role: member.role }
      : { email: "", role: "member" },
  });

  const submitForm = async (data) => {
    const error = await onSubmit(data);

    if (error) {
      setError("root", {
        type: "manual",
        message: error,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(submitForm)} className="space-y-5" noValidate>
      {isEditing ? (
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="font-medium">{member.name}</p>

          <p className="text-sm text-slate-500">{member.email}</p>
        </div>
      ) : (
        <Input
          label="Email Address"
          type="email"
          placeholder="Enter existing user's email"
          error={errors.email?.message}
          {...register("email")}
        />
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="member-role"
          className="block text-sm font-medium text-slate-700"
        >
          Project Role
        </label>

        <select
          id="member-role"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary"
          {...register("role")}
        >
          {roleOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {errors.role && (
          <p className="text-xs text-danger">{errors.role.message}</p>
        )}
      </div>

      {errors.root && (
        <p role="alert" className="text-sm text-danger">
          {errors.root.message}
        </p>
      )}

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>

        <Button type="submit" loading={isSubmitting}>
          {isEditing ? "Update Role" : "Add Member"}
        </Button>
      </div>
    </form>
  );
}

export default MemberForm;
