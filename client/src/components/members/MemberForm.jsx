import { useEffect, useState } from "react";
import { getAvailableUsersApi } from "../../api/memberApi.js";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";

import {
  addMemberSchema,
  newMemberSchema,
  updateMemberRoleSchema,
} from "../../features/members/memberValidation.js";

import { MEMBER_ROLE_OPTIONS } from "../../constants/memberConstants.js";

function MemberForm({ projectId, member, currentRole, onSubmit, onCancel }) {
  const isEditing = Boolean(member);

  const [choice, setChoice] = useState("");
  const [users, setUsers] = useState([]);
  const [loadError, setLoadError] = useState("");
  const isNew = choice === "new";

  useEffect(() => {
    if (isEditing) return;
    const controller = new AbortController();
    getAvailableUsersApi(projectId, controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setUsers(items);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoadError("Unable to load existing users. Reopen the form to retry.");
        }
      });
    return () => controller.abort();
  }, [projectId, isEditing]);

  const roleOptions = MEMBER_ROLE_OPTIONS.filter(
    (option) => currentRole === "owner" || option.value === "member",
  );

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(isEditing ? updateMemberRoleSchema : isNew ? newMemberSchema : addMemberSchema),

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
        <div className="space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Team Member Name
            <select
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
              value={choice}
              onChange={(event) => {
                const value = event.target.value;
                setChoice(value);
                clearErrors();
                setValue("email", users.find((user) => user._id === value)?.email || "");
                setValue("password", "");
              }}
            >
              <option value="">Select a team member</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.name} ({user.email})
                </option>
              ))}
              <option value="new">Add a new user</option>
            </select>
          </label>
          {loadError && <p role="alert" className="text-sm text-danger">{loadError}</p>}
          {isNew && (
            <Input label="Full Name" error={errors.name?.message} {...register("name")} />
          )}
          {choice && (
            <Input
              label="Email Address"
              type="email"
              readOnly={!isNew}
              error={errors.email?.message}
              {...register("email")}
            />
          )}
          {!choice && errors.email && (
            <p role="alert" className="text-sm text-danger">Select a team member.</p>
          )}
          {isNew && (
            <Input
              label="New Account Password"
              type="password"
              autoComplete="new-password"
              error={errors.password?.message}
              {...register("password")}
            />
          )}
        </div>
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
          {isEditing ? "Update Role" : "Add"}
        </Button>
      </div>
    </form>
  );
}

export default MemberForm;
