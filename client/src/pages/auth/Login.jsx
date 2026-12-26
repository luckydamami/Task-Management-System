import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch, useSelector } from "react-redux";
import { Mail, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

import { loginUser } from "../../features/auth/authThunks.js";
import { loginSchema } from "../../features/auth/authValidation.js";
import { ROUTES } from "../../constants/routes.js";

import Input from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import PasswordInput from "../../components/ui/PasswordInput.jsx";

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const loading = useSelector((state) => state.auth.loading);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      await dispatch(
        loginUser({
          email: data.email,
          password: data.password,
        }),
      ).unwrap();

      toast.success("Login successful");

      navigate(ROUTES.DASHBOARD, {
        replace: true,
      });
    } catch (error) {
      toast.error(typeof error === "string" ? error : "Login failed");
    }
  };

  return (
    <div className="w-full">
      {/* Page Heading */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-text-primary">
          Welcome back
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-text-secondary">
          Sign in to your FlowPilot workspace and continue managing your
          projects.
        </p>
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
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
          placeholder="Enter your password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />

        <Button
          type="submit"
          size="lg"
          loading={loading}
          disabled={loading}
          className="mt-2 w-full"
        >
          {loading ? "Signing in..." : "Sign In"}

          {!loading && <ArrowRight size={18} />}
        </Button>
      </form>

      {/* Register Link */}
      <div className="mt-8 border-t border-border pt-6 text-center">
        <p className="text-sm text-text-secondary">
          New to FlowPilot?{" "}
          <Link
            to={ROUTES.REGISTER}
            className="font-bold text-primary-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
