"use client";
import React, { use, useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { loginSchema } from "@/library/ValidationSchema";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { ErrorAlert, SuccessAlert } from "./alert";

const LoginForm = () => {
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const LoginForm = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const Submit = async (data) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();

    if (!result.success) {
      ErrorAlert("Login failed: " + result.error);
      return;
    } else {
      sessionStorage.setItem("token", JSON.stringify(result?.token));
      SuccessAlert("Login successful!");
      router.push("/dashboard");
    }
  };

  const handleRememberMe = (e) => {
    const data = LoginForm.getValues();
    if (e.target.checked) {
      if (data.email !== "" && data.password !== "") {
        sessionStorage.setItem("email", data.email);
        sessionStorage.setItem("password", data.password);
      }
    } else {
      sessionStorage.removeItem("email");
      sessionStorage.removeItem("password");
    }
    setRememberMe(e.target.checked);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const savedEmail = sessionStorage.getItem("email");
      const savedPassword = sessionStorage.getItem("password");
      if (savedEmail) LoginForm.setValue("email", savedEmail);
      if (savedPassword) LoginForm.setValue("password", savedPassword);
    } catch (err) {
      console.warn("Could not read sessionStorage:", err);
    }
  }, [LoginForm]);

  useEffect(() => {
    const values = LoginForm.getValues();
    setRememberMe(!!(values.email && values.password));
  }, [LoginForm.watch("email"), LoginForm.watch("password")]);

  return (
    <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 md:p-12 bg-white">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-8">
          Welcome back
        </h1>

        <form className="space-y-5" onSubmit={LoginForm.handleSubmit(Submit)}>
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-[#1a1a1a] mb-2"
            >
              Email
            </label>
            <input
              type="email"
              id="email"
              {...LoginForm.register("email")}
              placeholder="name@example.com"
              className="w-full px-4 py-3 border border-[#e5e5e5] rounded-md text-[#1a1a1a] placeholder:text-[#9ca3af] focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent"
            />
            <p className="text-red-500 text-left text-sm">
              {LoginForm.formState.errors.email?.message}
            </p>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[#1a1a1a] mb-2"
            >
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                {...LoginForm.register("password")}
                placeholder="••••••••••"
                className="w-full px-4 py-3 border border-[#e5e5e5] rounded-md text-[#1a1a1a] placeholder:text-[#9ca3af] focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9ca3af] hover:text-[#666]"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            <p className="text-red-500 text-left text-sm">
              {LoginForm.formState.errors.password?.message}
            </p>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={(e) => handleRememberMe(e)}
              className="w-4 h-4 border-[#e5e5e5] rounded text-[#2563eb] focus:ring-[#2563eb]"
            />
            <label htmlFor="remember" className="ml-2 text-sm text-[#666]">
              Remember me
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#2563eb] text-white rounded-md hover:bg-[#1d4ed8] transition-colors font-medium"
          >
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginForm;
