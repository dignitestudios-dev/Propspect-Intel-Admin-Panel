import { useEffect, useState } from "react";
import { Pencil, Eye, EyeOff } from "lucide-react";
import { useFormik } from "formik";
import { addUserSchema } from "../../../schema/userSchema/userSchema";
import { addUserInitialValues } from "../../../init/addUserInitialValues";
import axiosinstance from "../../../axios";
import { SuccessToast, ErrorToast } from "../../../components/global/Toaster";
import Dialog from "../../../ui/Dialog";
import Button from "../../../ui/Button";
import { TextField } from "../../../ui/Field";
import Segmented from "../../../ui/Segmented";

const AddUserModal = ({ setIsAddUserModalOpen, userStatus, setUserStatus, onNext, editUser,
  setEditUser, refetch, setIsSuccess, setSuccessType }) => {
  const [loading, setLoading] = useState(false);
  const [profilePreview, setProfilePreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const formik = useFormik({
    initialValues: editUser
      ? {
        username: editUser.name || "",
        email: editUser.email || "",
        password: "",
        subscriptionDate: editUser.subscriptionEndDate?.slice(0, 10) || "",
        status: editUser.isActive ? "Active" : "Inactive",
        subscription: editUser.subscriptionPlan || "",
        profileImage: null
      }
      : addUserInitialValues,
    validationSchema: addUserSchema(!!editUser),
    enableReinitialize: true,
    onSubmit: async (values) => {
      setLoading(true);

      try {
        const formData = new FormData();

        formData.append("name", values.username);
        formData.append("email", values.email);

        if (values.password) {
          formData.append("password", values.password);
        }

        formData.append("subscriptionEndDate", values.subscriptionDate);
        formData.append("subscriptionPlan", values.subscription);
        formData.append("isActive", values.status === "Active");

        if (values.profileImage) {
          formData.append("profilePicture", values.profileImage);
        }

        let response;

        if (editUser) {
          response = await axiosinstance.put(`/user/${editUser._id}`, formData);
        } else {
          response = await axiosinstance.post("/user", formData);
        }

        if (response?.status === 201 || response?.status === 200) {

          SuccessToast(
            response.data?.message ||
            (editUser ? "User updated successfully" : "User added successfully")
          );
          setSuccessType(editUser ? "updated" : "added")

          setIsAddUserModalOpen(false);
          if (setEditUser) {
            setEditUser(null);
          }
          refetch();
          if (setIsSuccess) {
            setIsSuccess(true);
          }

        }

      } catch (error) {
        ErrorToast(
          error?.response?.data?.message || "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }
  });


  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      formik.setFieldValue("profileImage", file);
      const previewUrl = URL.createObjectURL(file);
      setProfilePreview(previewUrl);
    }
  };

  useEffect(() => {
    if (editUser?.profilePicture) {
      setProfilePreview(editUser.profilePicture);
    }
  }, [editUser]);
  const getTodayLocal = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const selectCls = `h-9 w-full rounded-lg border bg-white/70 px-3 text-sm text-ink shadow-card focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20 ${
    formik.touched.subscription && formik.errors.subscription ? "border-red-500" : "border-ink-900/[0.12]"
  }`;

  return (
    <Dialog
      open
      onClose={() => setIsAddUserModalOpen(false)}
      title={editUser ? "Edit user" : "Add user"}
      description={editUser ? "Update this account's details." : "Create a new account for the app."}
      footer={
        <>
          <Button variant="secondary" onClick={() => setIsAddUserModalOpen(false)} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" form="user-form" loading={loading}>
            {loading ? "Saving..." : editUser ? "Update user" : "Add user"}
          </Button>
        </>
      }
    >
      <form id="user-form" onSubmit={formik.handleSubmit} className="space-y-4">
        <div className="flex flex-col items-center gap-1.5">
          <div className="relative">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-ink-900/[0.12] bg-white/70 text-xl font-medium text-ink-400 shadow-card">
              {profilePreview ? (
                <img src={profilePreview} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                "U"
              )}
            </div>
            <label className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-ink-900/[0.12] bg-white text-ink-600 shadow-card hover:text-ink focus-within:ring-2 focus-within:ring-signal/40">
              <Pencil className="h-3 w-3" />
              <span className="sr-only">Change profile photo</span>
              <input
                type="file"
                accept="image/png, image/jpeg, image/jpg"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                onChange={handleFileChange}
              />
            </label>
          </div>
          {formik.errors.profileImage && (
            <p role="alert" className="text-center text-xs text-red-600">{formik.errors.profileImage}</p>
          )}
        </div>

        <TextField
          label="Username"
          type="text"
          name="username"
          data-autofocus
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.username}
          maxLength={50}
          error={formik.touched.username && formik.errors.username}
        />

        <TextField
          label="Email"
          type="email"
          name="email"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.email}
          disabled={!!editUser}
          maxLength={150}
          error={formik.touched.email && formik.errors.email}
        />

        <TextField
          label="Password"
          type={showPassword ? "text" : "password"}
          name="password"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.password}
          maxLength={50}
          error={formik.touched.password && formik.errors.password}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="rounded-md p-1.5 text-ink-500 hover:text-ink"
            >
              {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="user-plan" className="mb-1.5 block text-[13px] font-medium text-ink-700">
              Subscription plan
            </label>
            <select
              id="user-plan"
              name="subscription"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.subscription}
              className={selectCls}
            >
              <option value="">Select plan</option>
              <option value="Basic">Basic</option>
              <option value="Premium">Premium</option>
              <option value="Pro">Pro</option>
            </select>
            {formik.touched.subscription && formik.errors.subscription && (
              <p role="alert" className="mt-1.5 text-xs text-red-600">{formik.errors.subscription}</p>
            )}
          </div>

          <TextField
            label="Subscription end date"
            type="date"
            name="subscriptionDate"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.subscriptionDate}
            min={getTodayLocal()}
            error={formik.touched.subscriptionDate && formik.errors.subscriptionDate}
          />
        </div>

        <div>
          <p className="mb-1.5 text-[13px] font-medium text-ink-700">Status</p>
          <Segmented
            label="User status"
            value={formik.values.status}
            onChange={(status) => {
              setUserStatus(status);
              formik.setFieldValue("status", status);
            }}
            options={[
              { value: "Active", label: "Active" },
              { value: "Inactive", label: "Inactive" },
            ]}
          />
          {formik.touched.status && formik.errors.status && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">{formik.errors.status}</p>
          )}
        </div>
      </form>
    </Dialog>
  );
};

export default AddUserModal;