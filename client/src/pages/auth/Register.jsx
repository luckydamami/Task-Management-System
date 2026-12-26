import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch, useSelector } from "react-redux";
import { User, Mail, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

import { registerUser } from "../../features/auth/authThunks.js";
import { registerSchema } from "../../features/auth/authValidation.js";
import { ROUTES } from "../../constants/routes.js";

import Input from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import PasswordInput from "../../components/ui/PasswordInput.jsx";

function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const loading = useSelector((state) => state.auth.loading);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      await dispatch(
        registerUser({
          name: data.name,
          email: data.email,
          password: data.password,
        }),
      ).unwrap();

      toast.success("Account created successfully. Please sign in.");

      navigate(ROUTES.LOGIN, {
        replace: true,
      });
    } catch (error) {
      toast.error(typeof error === "string" ? error : "Registration failed");
    }
  };

  return (
    <div className="w-full">
      {/* Page Heading */}
      <div className="mb-7">
        <h1 className="text-3xl font-extrabold tracking-tight text-text-primary">
          Create your account
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-text-secondary">
          Get started with FlowPilot and bring your projects and team together.
        </p>
      </div>

      {/* Registration Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Full Name"
          placeholder="Enter your full name"
          autoComplete="name"
          startAdornment={<User size={18} />}
          error={errors.name?.message}
          {...register("name")}
        />

        <Input
          label="Email Address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          startAdornment={<Mail size={18} />}
          error={errors.email?.message}
          {...register("email")}
        />

        <PasswordInput
          label="Password"
          placeholder="Create a password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />

        <PasswordInput
          label="Confirm Password"
          placeholder="Confirm your password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <Button
          type="submit"
          size="lg"
          loading={loading}
          disabled={loading}
          className="mt-2 w-full"
        >
          {loading ? "Creating account..." : "Create Account"}

          {!loading && <ArrowRight size={18} />}
        </Button>
      </form>

      {/* Login Link */}
      <div className="mt-7 border-t border-border pt-6 text-center">
        <p className="text-sm text-text-secondary">
          Already have an account?{" "}
          <Link
            to={ROUTES.LOGIN}
            className="font-bold text-primary-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
