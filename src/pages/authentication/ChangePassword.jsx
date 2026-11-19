import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router";
import { Eye, EyeOff } from "lucide-react";
import { TextField } from "../../ui/Field";
import Button from "../../ui/Button";
import { ErrorToast, SuccessToast } from "../../components/global/Toaster";
import axiosinstance from "../../axios";
import Cookies from 'js-cookie'

const changePasswordSchema = Yup.object({
  password: Yup.string()
    .required("Password is required")
    .min(8, "Password must be at least 8 characters")
    .matches(/[A-Z]/, "Must contain at least one uppercase letter")
    .matches(/[a-z]/, "Must contain at least one lowercase letter")
    .matches(/[0-9]/, "Must contain at least one number")
    .matches(/[!@#$%^&*(),.?":{}|<>]/, "Must contain at least one special character"),
  confirmPassword: Yup.string()
    .required("Confirm Password is required")
    .oneOf([Yup.ref("password")], "Passwords must match"),
});

const ChangePassword = () => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const { values, handleChange, handleBlur, handleSubmit, errors, touched } =
    useFormik({
      initialValues: {
        password: "",
        confirmPassword: "",
      },
      validationSchema: changePasswordSchema,
      onSubmit: async (values) => {
        setLoading(true);
        try {
          const response = await axiosinstance.put("/user/change/password", {
            password: values.password,
          });
          if (response?.status === 200) {
            SuccessToast(response.data?.message || "Password changed successfully!");
            navigate("/auth/login");
            Cookies.remove('adminToken')
            localStorage.removeItem('email')

          }
        } catch (error) {
          ErrorToast(error?.response?.data?.message || "Password change failed. Try again.");
        } finally {
          setLoading(false);
        }
      },
    });

  const eye = (visible, toggle, label) => (
    <button
      type="button"
      onClick={toggle}
      aria-label={visible ? `Hide ${label}` : `Show ${label}`}
      className="rounded-md p-2 text-ink-400 transition-colors hover:text-ink"
    >
      {visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
    </button>
  );

  return (
    <div>
      <h2 className="text-xl font-semibold text-ink">Choose a new password</h2>
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-500">
        Use at least 8 characters with upper and lower case letters, a number and a symbol.
      </p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
        <TextField
          size="lg"
          label="New password"
          type={isPasswordVisible ? "text" : "password"}
          name="password"
          autoComplete="new-password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Enter new password"
          error={errors.password && touched.password ? errors.password : ""}
          trailing={eye(isPasswordVisible, () => setIsPasswordVisible((prev) => !prev), "password")}
        />

        <TextField
          size="lg"
          label="Confirm password"
          type={isConfirmPasswordVisible ? "text" : "password"}
          name="confirmPassword"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Confirm new password"
          error={errors.confirmPassword && touched.confirmPassword ? errors.confirmPassword : ""}
          trailing={eye(isConfirmPasswordVisible, () => setIsConfirmPasswordVisible((prev) => !prev), "password confirmation")}
        />

        <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading}>
          {loading ? "Changing" : "Change password"}
        </Button>
      </form>
    </div>
  );
};

export default ChangePassword;