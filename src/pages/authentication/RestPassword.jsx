import React, { useState } from "react";
import { useFormik } from "formik";
import { signInSchema } from "../../schema/authentication/dummyLoginSchema";
import { useNavigate, NavLink } from "react-router";
import { TextField } from "../../ui/Field";
import Button from "../../ui/Button";
import { ErrorToast, SuccessToast } from "../../components/global/Toaster";
import axiosinstance from "../../axios";

const RestPassword = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const { values, handleBlur, handleChange, handleSubmit, errors, touched } =
    useFormik({
      initialValues: { email: "" },
      validationSchema: signInSchema.pick(["email"]),
      onSubmit: async (values) => {
        setLoading(true);
        try {
          const response = await axiosinstance.post("/user/otp/request", {
            email: values.email,
          });

          if (response.status === 200) {
            SuccessToast(response.data?.message || "Recovery link sent!");
            navigate("/auth/otp-verification");
            localStorage.setItem('email', values.email)
          }
        } catch (error) {
          ErrorToast(error?.response?.data?.message || "Something went wrong!");
        } finally {
          setLoading(false);
        }
      },
    });

  return (
    <div>
      <h2 className="text-xl font-semibold text-ink">Reset your password</h2>
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-500">
        Enter your email and we will send a 6 digit code to confirm it is you.
      </p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
        <TextField
          size="lg"
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="admin@prospectintel.com"
          error={errors.email && touched.email ? errors.email : ""}
        />

        <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading}>
          {loading ? "Sending code" : "Send code"}
        </Button>
        <NavLink to="/auth/login" className="block text-center text-[13px] font-medium text-signal-700 hover:underline">
          Back to sign in
        </NavLink>
      </form>
    </div>
  );
};

export default RestPassword;