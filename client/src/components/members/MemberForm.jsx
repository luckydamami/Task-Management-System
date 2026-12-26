import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  UserPlus,
  UserRound,
  Mail,
  LockKeyhole,
  ShieldCheck,
  Info,
  AlertCircle,
  Check,
} from "lucide-react";

import { getAvailableUsersApi } from "../../api/memberApi.js";

import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";
import Button from "../ui/Button.jsx";
import Badge from "../ui/Badge.jsx";

import {
  addMemberSchema,
  newMemberSchema,
  updateMemberRoleSchema,
} from "../../features/members/memberValidation.js";

import {
  MEMBER_ROLE_OPTIONS,
  MEMBER_ROLE_VARIANTS,
} from "../../constants/memberConstants.js";

function MemberForm({ projectId, member, currentRole, onSubmit, onCancel }) {
  const isEditing = Boolean(member);

  const [choice, setChoice] = useState("");
  const [users, setUsers] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(!isEditing);

  const isNew = choice === "new";

  useEffect(() => {
    if (isEditing) return;

    const controller = new AbortController();

    getAvailableUsersApi(projectId, controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) {
          setUsers(items);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoadError(
            "Unable to load existing users. Reopen the form to retry.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingUsers(false);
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
    resolver: zodResolver(
      isEditing
        ? updateMemberRoleSchema
        : isNew
          ? newMemberSchema
          : addMemberSchema,
    ),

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

  const handleUserChange = (event) => {
    const value = event.target.value;

    setChoice(value);
    clearErrors();

    setValue("email", users.find((user) => user._id === value)?.email || "");

    setValue("password", "");
    setValue("name", "");
  };

  const initials = member?.name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  return (
    <form onSubmit={handleSubmit(submitForm)} className="space-y-5" noValidate>
      {/* Form Header */}
      {isEditing ? (
        <div className="flex items-center gap-4 rounded-xl border border-border bg-background p-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
            {initials || "U"}
          </div>

          <div className="min-w-0 flex-1">
            <p className="break-words font-semibold text-text-primary">
              {member.name}
            </p>

            <p className="mt-1 break-all text-xs text-text-secondary">
              {member.email}
            </p>

            <div className="mt-2">
              <Badge variant={MEMBER_ROLE_VARIANTS[member.role] || "default"}>
                <span className="capitalize">{member.role}</span>
              </Badge>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-xl border border-primary/10 bg-primary/5 p-4">
          <div className="rounded-xl bg-primary/10 p-3 text-primary">
            <UserPlus size={23} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-text-primary">
              Expand Your Team
            </h3>

            <p className="mt-1 text-xs text-text-secondary">
              Add an existing user or create a new team account.
            </p>
          </div>
        </div>
      )}

      {/* Member Selection */}
      {!isEditing && (
        <div className="space-y-4">
          <Select
            label="Team Member"
            value={choice}
            onChange={handleUserChange}
            disabled={loadingUsers || isSubmitting}
            error={
              !choice && errors.email ? "Select a team member." : undefined
            }
            required
          >
            <option value="">
              {loadingUsers ? "Loading users..." : "Select a team member"}
            </option>

            {users.map((user) => (
              <option key={user._id} value={user._id}>
                {user.name} — {user.email}
              </option>
            ))}

            <option value="new">+ Add a new user</option>
          </Select>

          {loadError && (
            <p role="alert" className="text-xs text-danger">
              {loadError}
            </p>
          )}

          {isNew && (
            <Input
              label="Full Name"
              placeholder="Enter full name"
              startAdornment={<UserRound size={18} />}
              error={errors.name?.message}
              disabled={isSubmitting}
              required
              {...register("name")}
            />
          )}

          {choice && (
            <Input
              label="Email Address"
              type="email"
              placeholder="name@example.com"
              startAdornment={<Mail size={18} />}
              readOnly={!isNew}
              error={errors.email?.message}
              disabled={isSubmitting}
              required
              {...register("email")}
            />
          )}

          {isNew && (
            <Input
              label="New Account Password"
              type="password"
              autoComplete="new-password"
              placeholder="Create a secure password"
              startAdornment={<LockKeyhole size={18} />}
              error={errors.password?.message}
              disabled={isSubmitting}
              required
              {...register("password")}
            />
          )}
        </div>
      )}

      {/* Project Role */}
      <Select
        label="Project Role"
        error={errors.role?.message}
        disabled={isSubmitting}
        required
        {...register("role")}
      >
        {roleOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>

      {/* Role Information */}
      <div className="flex items-start gap-3 rounded-xl border border-border bg-background p-3">
        <ShieldCheck size={19} className="shrink-0 text-primary" />

        <div className="space-y-1 text-xs leading-relaxed text-text-secondary">
          <p>
            <strong>Manager:</strong> Manage project tasks and normal team
            members.
          </p>

          <p>
            <strong>Member:</strong> Collaborate on assigned project tasks.
          </p>
        </div>
      </div>

      {currentRole === "manager" && (
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <Info size={15} className="shrink-0 text-primary" />
          Managers can only add normal members.
        </div>
      )}

      {/* API Error */}
      {errors.root && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-danger/20 bg-danger/5 p-3 text-sm text-danger"
        >
          <AlertCircle size={18} className="shrink-0" />
          {errors.root.message}
        </div>
      )}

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

        <Button
          type="submit"
          size="lg"
          loading={isSubmitting}
          disabled={!isEditing && loadingUsers}
        >
          {!isSubmitting &&
            (isEditing ? <Check size={18} /> : <UserPlus size={18} />)}

          {isSubmitting
            ? "Saving..."
            : isEditing
              ? "Update Role"
              : "Add Member"}
        </Button>
      </div>
    </form>
  );
}

export default MemberForm;
