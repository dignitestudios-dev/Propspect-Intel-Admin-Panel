import { Plus, Search, Pencil, Trash2, GraduationCap } from "lucide-react";
import { NoImageUpload } from "../../assets/export";
import Section, { PageHeader } from "../../ui/Section";
import Button from "../../ui/Button";
import EmptyState from "../../ui/EmptyState";
import { Checkbox } from "../../ui/Field";
import { useEffect, useState } from "react";
import CreateSchoolModal from "../../components/app/SchoolManagement/CreateSchoolModal";
import EditSchoolModal from "../../components/app/SchoolManagement/EditSchoolModal";
import DeleteModal from "../../components/global/DeleteModal";
import SuccessModal from "../../components/global/SuccessModal";
import { useQuery } from "@tanstack/react-query";
import { getSchool } from "../../lib/query/queryFn";
import axiosinstance from "../../axios";
import { ErrorToast, SuccessToast } from "../../components/global/Toaster";
import Pagination from "../../components/global/Pagination";
import useListParams, { useClampPage, useSearchBox } from "../../lib/listParams";

// 12 divides evenly into the 2, 3 and 4 column layouts, so the last row is always full.
const PAGE_SIZE = 12;

export default function SchoolManagement() {
  const [editMode, setEditMode] = useState('')
  const [addSchoolModal, setAddSchoolModal] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [isDelete, setIsDelete] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteId, setDeleteId] = useState('')
  const { get, pageOf, update } = useListParams();
  const page = pageOf();
  const query = get("q");
  const [search, setSearch] = useSearchBox(query, update);
  const sortByName = get("sort") === "name";
  const [subject, setSubject] = useState(editMode?.name || '');
  const [logo, setLogo] = useState(editMode?.logo ? { src: editMode.logo, name: "Logo.png", size: "2 mb" } : null);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["school", page, query, sortByName, PAGE_SIZE],
    queryFn: () =>
      getSchool({
        page,
        itemsPerPage: PAGE_SIZE,
        search: query,
        sort: sortByName,
      }),
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
  });



  const handleDelete = async (deleteId) => {

    setDeleteLoading(true)
    try {
      const response = await axiosinstance.delete(`/school/${deleteId}`)
      if (response?.status === 200) {
        SuccessToast(response?.data?.message)
        setIsDelete(false)
        refetch()

      }
    } catch (err) {
      ErrorToast(err?.response?.data?.message)
    } finally {
      setDeleteLoading(false)
    }
  }
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= data?.pagination?.totalPages) {
      update({ page: newPage > 1 ? newPage : "" });
    }
  };
  useClampPage(page, data?.pagination?.totalPages, update);
  useEffect(() => {
    if (editMode) {
      setSubject(editMode.name || "");
      setLogo(editMode.logo ? { src: editMode.logo, name: "Logo.png", size: "2 mb" } : null);
    }
  }, [editMode]);
  return (
    <div className="w-full space-y-5">
      <PageHeader
        title="School management"
        description="Manage schools and their logos."
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setEditMode(null);
              setSubject("");
              setLogo(null);
              setAddSchoolModal(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add school
          </Button>
        }
      />

      <Section
        title="All schools"
        flush
        actions={
          <>
            <Checkbox
              id="sortName"
              label="Sort by name (A-Z)"
              checked={sortByName}
              onChange={(e) => {
                update({ sort: e.target.checked ? "name" : "", page: "" });
              }}
            />
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type="search"
                value={search}
                placeholder="Search schools"
                aria-label="Search schools"
                onChange={(e) => setSearch(e.target.value)}
                className="h-8 w-52 rounded-lg border border-ink-900/[0.12] bg-white/70 pl-9 pr-3 text-[13px] text-ink shadow-card placeholder:text-ink-400 focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20"
              />
            </div>
          </>
        }
      >
        <div className="p-5">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4" role="status" aria-label="Loading schools">
              {Array.from({ length: PAGE_SIZE }).map((_, i) => (
                <div key={i} className="card animate-pulse p-5">
                  <div className="mx-auto h-16 w-16 rounded-full bg-ink-100" />
                  <div className="mx-auto mt-4 h-4 w-2/3 rounded bg-ink-100" />
                  <div className="mt-5 h-8 rounded-lg bg-ink-100" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <EmptyState title="Couldn't load schools">Check your connection and refresh the page.</EmptyState>
          ) : data?.data?.length === 0 ? (
            <EmptyState icon={GraduationCap} title="No schools found">
              {search ? "Try a different name." : "Add a school to get started."}
            </EmptyState>
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {data?.data?.map((item) => (
                <li
                  key={item._id}
                  className="group card flex flex-col items-center p-5 text-center transition-shadow hover:shadow-lift"
                >
                  <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-white bg-white shadow-card ring-4 ring-signal/10">
                    <img
                      src={item?.logo || NoImageUpload}
                      alt=""
                      className="h-full w-full object-contain p-1.5"
                    />
                  </span>
                  <h3 className="mt-4 line-clamp-2 min-h-[2.5rem] break-words text-sm font-semibold leading-snug text-ink" title={item?.name}>
                    {item?.name}
                  </h3>
                  <div className="mt-4 flex w-full items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="flex-1"
                      aria-label={`Edit ${item?.name}`}
                      onClick={() => {
                        setEditMode(item);
                        setAddSchoolModal(true);
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete ${item?.name}`}
                      title="Delete"
                      className="hover:!bg-red-50 hover:!text-red-600"
                      onClick={() => {
                        setDeleteId(item?._id);
                        setIsDelete(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="border-t border-ink-900/10 px-4 pb-3">
          <Pagination
            pagination={data?.pagination || { currentPage: 1, totalPages: 1 }}
            onPageChange={handlePageChange}
          />
        </div>
      </Section>

      {addSchoolModal && (
        <CreateSchoolModal
          editMode={editMode}
          setPage={() => update({ page: "" })}
          isOpen={addSchoolModal}
          onNext={() => {
            setAddSchoolModal(false);
            setIsSuccess(true);
          }}
          setSubject={setSubject}
          subject={subject}
          logo={logo}
          setLogo={setLogo}
          onClick={() => {
            setAddSchoolModal(false);
          }}
          title="Email verified"
          description="Your email has been verified successfully."
        />
      )}
      {isSuccess && (
        <SuccessModal
          onClick={() => {
            setIsSuccess(false);
          }}
          title={`School ${editMode?._id ? "updated" : "added"}`}
          message={`School has been ${editMode?._id ? "updated" : "added"} successfully.`}
        />
      )}
      {selectedSchool && (
        <EditSchoolModal
          isOpen={!!selectedSchool}
          onClick={() => setSelectedSchool(null)}
          school={selectedSchool}
        />
      )}
      {isDelete && (
        <DeleteModal
          isOpen={isDelete}
          onClick={() => {
            setIsDelete(false);
          }}
          loading={deleteLoading}
          onNext={() => handleDelete(deleteId)}
          message={"This school will be permanently deleted."}
          title={"Delete school?"}
        />
      )}
    </div>
  );
}
