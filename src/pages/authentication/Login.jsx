import { useState } from "react";
import { useFormik } from "formik";
import { loginValues } from "../../init/authentication/dummyLoginValues";
import { signInSchema } from "../../schema/authentication/dummyLoginSchema";
import { NavLink, useNavigate } from "react-router";
import { Eye, EyeOff } from "lucide-react";
import { TextField } from "../../ui/Field";
import Button from "../../ui/Button";
import axiosinstance from "../../axios";
import { ErrorToast, SuccessToast } from "../../components/global/Toaster";
import Cookies from "js-cookie";
import { useAppDispatch } from "../../lib/store/hook";
import { login } from "../../lib/store/feature/authSlice";

const Login = () => {
  const dispatch = useAppDispatch();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const { values, handleBlur, handleChange, handleSubmit, errors, touched } =
    useFormik({
      initialValues: loginValues,
      validationSchema: signInSchema,
      onSubmit: async (values) => {
        setLoading(true);
        try {
          const response = await axiosinstance.post("/user/login", {
            email: values.email,
            password: values.password,
            role: 'Admin',
          });
          if (response.status === 200) {
            const data = response?.data?.data;

            dispatch(
              login({
                token: data?.token,
                user: data?.user,
              })
            );
            SuccessToast(response.data?.message || "Login Successful");

            navigate("/app/dashboard");
          }
        } catch (error) {
          ErrorToast(error?.response?.data?.message || "Login failed. Try again.");
        } finally {
          setLoading(false);
        }
      },
    });

  return (
    <div>
      <h2 className="text-xl font-semibold text-ink">Sign in</h2>
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-500">
        Use your administrator email and password to manage Prospect Intel.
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

        <TextField
          size="lg"
          label="Password"
          type={isPasswordVisible ? "text" : "password"}
          name="password"
          autoComplete="current-password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Your password"
          error={errors.password && touched.password ? errors.password : ""}
          trailing={
            <button
              type="button"
              onClick={() => setIsPasswordVisible((prev) => !prev)}
              aria-label={isPasswordVisible ? "Hide password" : "Show password"}
              className="rounded-md p-2 text-ink-400 transition-colors hover:text-ink"
            >
              {isPasswordVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
          }
        />

        <div className="text-right">
          <NavLink to="/auth/rest-password" className="text-[13px] font-medium text-signal-700 hover:underline">
            Forgot password?
          </NavLink>
        </div>

        <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading}>
          {loading ? "Signing in" : "Log in"}
        </Button>
      </form>
    </div>
  );
};

export default Login;