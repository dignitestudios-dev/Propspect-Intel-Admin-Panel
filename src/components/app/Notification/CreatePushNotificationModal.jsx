import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Search, X, ChevronDown, Check } from "lucide-react";
import Avatar from "../../../ui/Avatar";
import { getUsers } from "../../../lib/query/queryFn";
import useDebounce from "../../../lib/store/hook";
import { notificationSchema } from "../../../schema/notiSchema/NotiSchema";
import { useFormik } from "formik";
import axiosinstance from "../../../axios";
import { ErrorToast, SuccessToast } from "../../global/Toaster";
import Dialog from "../../../ui/Dialog";
import Button from "../../../ui/Button";
import Segmented from "../../../ui/Segmented";
import { TextField, TextArea } from "../../../ui/Field";

const USER_LIMIT = 6;

const CreatePushNotificationModal = ({ onClick, onNext }) => {
  const [activeTab, setActiveTab] = useState("new");
  const [search, setSearch] = useState("")
  const [activeIndex, setActiveIndex] = useState(0)
  const pickerRef = useRef(null)
  const [selectedUser, setSelectedUser] = useState(null)
  const [showDropdown, setShowDropdown] = useState(false)
  const [loading, setLoading] = useState(false)
  const queryClient = useQueryClient();
  const debouncedSearch = useDebounce(search, 500)

  const { data, isLoading } = useQuery({
    queryKey: ["notification-users", debouncedSearch],
    queryFn: () => getUsers({ page: 1, itemsPerPage: USER_LIMIT, search: debouncedSearch.trim() }),
    enabled: activeTab === "user",
    keepPreviousData: true,
    staleTime: 1000 * 60,
  });
  const users = data?.data || [];

  useEffect(() => {
    setActiveIndex(0);
  }, [debouncedSearch, showDropdown]);

  useEffect(() => {
    if (!showDropdown) return undefined;
    const onDown = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) setShowDropdown(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [showDropdown]);

  const chooseUser = (user) => {
    setSelectedUser(user);
    setSearch("");
    setShowDropdown(false);
  };

  const clearUser = () => {
    setSelectedUser(null);
    setSearch("");
  };

  const formik = useFormik({
    initialValues: {
      title: "",
      description: "",
      userId: null,
    },
    validationSchema: notificationSchema,
    onSubmit: async (values) => {
      if (activeTab === "user" && !selectedUser?._id) {
        ErrorToast("Please select user first");
        return;
      }
      const payload = {
        title: values.title,
        description: values.description,
        notificationType: activeTab === "new" ? "All" : "Specific",
        ...(activeTab === "user" && { receiver: selectedUser?._id }),
      };
      setLoading(true)
      try {
        const response = await axiosinstance.post('/notification', payload)
        if (response?.status === 200 || response?.status === 201) {
          SuccessToast(response?.data?.message)
          queryClient.invalidateQueries({ queryKey: ["notification"] });

          onNext()

        }
      } catch (err) {
        console.log(err)
        ErrorToast(err?.response?.data?.message)
      } finally {
        setLoading(false)
      }

    },
  });

  return (
    <Dialog
      open
      onClose={onClick}
      title="Send notification"
      description="Send a push notification to everyone or to one user."
      footer={
        <>
          <Button variant="secondary" onClick={onClick} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={formik.handleSubmit} loading={loading}>
            {loading ? "Sending" : "Send"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Segmented
          label="Audience"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { value: "new", label: "All users" },
            { value: "user", label: "Specific user" },
          ]}
        />

        {activeTab === "user" && (
          <div ref={pickerRef} className="relative">
            <span className="mb-1.5 block text-[13px] font-medium text-ink-700">Send to</span>

            {selectedUser && !showDropdown ? (
              <div className="flex h-11 w-full items-center gap-1 rounded-lg border border-ink-900/[0.12] bg-white/70 pr-1.5 shadow-card transition-colors hover:border-ink-200">
                <button
                  type="button"
                  onClick={() => setShowDropdown(true)}
                  aria-label="Change selected user"
                  className="flex h-full min-w-0 flex-1 items-center gap-3 rounded-lg px-3 text-left"
                >
                  <Avatar src={selectedUser.profilePicture} name={selectedUser.name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">{selectedUser.name}</span>
                    <span className="block truncate text-xs text-ink-500">{selectedUser.email}</span>
                  </span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-ink-400" />
                </button>
                <button
                  type="button"
                  onClick={clearUser}
                  aria-label="Clear selected user"
                  className="rounded-md p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  type="text"
                  role="combobox"
                  aria-expanded={showDropdown}
                  aria-label="Search for a user"
                  value={search}
                  autoComplete="off"
                  autoFocus={!!selectedUser}
                  placeholder="Search by name or email"
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setShowDropdown(true);
                  }}
                  onFocus={() => setShowDropdown(true)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setActiveIndex((i) => Math.min(i + 1, users.length - 1));
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setActiveIndex((i) => Math.max(i - 1, 0));
                    } else if (e.key === "Enter") {
                      e.preventDefault();
                      if (showDropdown && users[activeIndex]) chooseUser(users[activeIndex]);
                    } else if (e.key === "Escape" && showDropdown) {
                      e.stopPropagation();
                      e.nativeEvent.stopPropagation();
                      setShowDropdown(false);
                    }
                  }}
                  className="h-11 w-full rounded-lg border border-ink-900/[0.12] bg-white/70 pl-9 pr-3 text-sm text-ink shadow-card placeholder:text-ink-400 transition-colors hover:border-ink-200 focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20 focus-visible:ring-offset-0"
                />
              </div>
            )}

            {showDropdown && (
              <div className="glass-menu absolute left-0 right-0 top-full z-20 mt-1.5 overflow-hidden rounded-xl">
                <ul role="listbox" aria-label="Users" className="max-h-60 overflow-y-auto p-1.5">
                  {isLoading ? (
                    <li className="space-y-2 p-2" aria-hidden="true">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="flex animate-pulse items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-ink-100" />
                          <div className="h-3.5 w-2/3 rounded bg-ink-100" />
                        </div>
                      ))}
                    </li>
                  ) : users.length > 0 ? (
                    users.map((user, i) => {
                      const chosen = selectedUser?._id === user._id;
                      return (
                        <li key={user._id || user.id} role="option" aria-selected={chosen}>
                          <button
                            type="button"
                            onMouseEnter={() => setActiveIndex(i)}
                            onClick={() => chooseUser(user)}
                            className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors ${
                              i === activeIndex ? "bg-signal/10" : ""
                            }`}
                          >
                            <Avatar src={user.profilePicture} name={user.name} size="sm" />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-ink">{user.name}</span>
                              <span className="block truncate text-xs text-ink-500">{user.email}</span>
                            </span>
                            {chosen && <Check className="h-4 w-4 shrink-0 text-signal" />}
                          </button>
                        </li>
                      );
                    })
                  ) : (
                    <li className="px-3 py-6 text-center text-[13px] text-ink-500">No users found</li>
                  )}
                </ul>
                {!isLoading && (data?.pagination?.totalPages || 1) > 1 && (
                  <p className="border-t border-ink-900/10 px-3 py-2 text-xs text-ink-500">
                    Showing the first {USER_LIMIT} users. Type to narrow the list.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        <TextField
          label="Title"
          type="text"
          name="title"
          value={formik.values.title}
          onChange={formik.handleChange}
          placeholder="Enter title here"
          maxLength={50}
          error={formik.touched.title && formik.errors.title ? formik.errors.title : ""}
        />

        <TextArea
          label="Description"
          name="description"
          value={formik.values.description}
          onChange={formik.handleChange}
          placeholder="Enter description here"
          maxLength={300}
          error={formik.touched.description && formik.errors.description ? formik.errors.description : ""}
        />
      </div>
    </Dialog>
  );
};

export default CreatePushNotificationModal;
