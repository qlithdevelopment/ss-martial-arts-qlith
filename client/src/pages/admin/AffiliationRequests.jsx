import React, { useState, useEffect, useCallback } from "react";
import { Trash2, RefreshCw, Eye } from "lucide-react";
import api from "../../api/axios";
import PaginationComponent from "../../components/PaginationComponent";
import ConfirmModal from "../../components/admin/reusecomponents/ConfirmationModal";

const AffiliationRequests = () => {
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);

  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const fetchApplications = useCallback(async (page = 1) => {
    try {
      setLoading(true);

      const res = await api.get(`/affiliation-applications?page=${page}`);

      const payload = res?.data?.data;

      setApplications(payload?.data || []);
      setPagination(payload || null);
    } catch (error) {
      console.error("Failed to fetch affiliation applications:", error);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications(1);
  }, [fetchApplications]);

  const handlePageChange = (page) => {
    fetchApplications(page);
  };

  const openDeleteModal = (id) => {
    setSelectedId(id);
    setShowConfirm(true);
  };

  const handleDelete = async () => {
    if (!selectedId) return;

    try {
      setDeleteLoading(true);

      await api.delete(`/affiliation-applications/${selectedId}`);

      setShowConfirm(false);
      setSelectedId(null);
      setSelectedApplication(null);

      const currentPage = pagination?.current_page || 1;
      const nextPage =
        applications.length === 1 && currentPage > 1
          ? currentPage - 1
          : currentPage;

      await fetchApplications(nextPage);
    } catch (error) {
      console.error("Failed to delete affiliation application:", error);
      alert(
        error?.response?.data?.message ||
          "Failed to delete application. Please try again.",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen ">
      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left">
            <thead className="bg-gray-100">
              <tr>
                {[
                  "Sl. No.",
                  "Academy Name",
                  "Applicant Name",
                  "Contact No.",
                  "District",
                  "Date of Birth",
                  "Nationality",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap px-5 py-4 text-xs font-bold uppercase tracking-wider text-gray-600"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index}>
                    {Array.from({ length: 8 }).map((_, cell) => (
                      <td key={cell} className="px-5 py-5">
                        <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : applications.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    className="px-5 py-16 text-center text-sm font-medium text-gray-500"
                  >
                    No affiliation requests found.
                  </td>
                </tr>
              ) : (
                applications.map((item, index) => (
                  <tr key={item.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4 text-sm text-gray-500">
                      {(pagination.current_page - 1) * pagination.per_page +
                        index +
                        1}
                    </td>

                    <td className="px-5 py-4">
                      <p className="max-w-[220px] text-sm font-bold uppercase text-gray-900">
                        {item.academy_name}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-800">
                        {item.name}
                      </p>
                      <p className="mt-1 text-xs capitalize text-gray-500">
                        {item.sex || "-"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                      {item.contact_no}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {item.district_name}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                      <div>{formatDate(item.date_of_birth)}</div>
                      {item.age != null && (
                        <span className="text-xs text-gray-400">
                          {item.age} years
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {item.nationality}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedApplication(item)}
                          title="View details"
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          onClick={() => openDeleteModal(item.id)}
                          title="Delete application"
                          className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && pagination && (
          <div className="border-t border-gray-100 px-5 py-4">
            <PaginationComponent
              pagination={pagination}
              onPageChange={handlePageChange}
              theme="light"
            />
          </div>
        )}
      </div>

      {/* View Details Modal */}
      {selectedApplication && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedApplication(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-gray-900">
                  Application Details
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Affiliation request #{selectedApplication.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedApplication(null)}
                className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-200"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                ["Academy Name", selectedApplication.academy_name],
                ["Applicant Name", selectedApplication.name],
                ["Contact Number", selectedApplication.contact_no],
                ["Sex", selectedApplication.sex],
                [
                  "Date of Birth",
                  formatDate(selectedApplication.date_of_birth),
                ],
                [
                  "Age",
                  selectedApplication.age != null
                    ? `${selectedApplication.age} years`
                    : "-",
                ],
                ["PIN Code", selectedApplication.pin_code],
                ["District", selectedApplication.district_name],
                ["Nationality", selectedApplication.nationality],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-gray-50 p-4">
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    {label}
                  </p>
                  <p className="break-words text-sm font-semibold text-gray-800">
                    {value || "-"}
                  </p>
                </div>
              ))}

              <div className="rounded-xl bg-gray-50 p-4 sm:col-span-2">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  Permanent Address
                </p>
                <p className="whitespace-pre-wrap text-sm font-semibold text-gray-800">
                  {selectedApplication.permanent_address || "-"}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4 sm:col-span-2">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  Martial Arts Experience
                </p>
                <p className="whitespace-pre-wrap text-sm font-semibold text-gray-800">
                  {selectedApplication.martial_arts_experience || "-"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => {
          if (!deleteLoading) {
            setShowConfirm(false);
            setSelectedId(null);
          }
        }}
        onConfirm={handleDelete}
        title="Delete Application?"
        message="Are you sure you want to delete this affiliation application? This action cannot be undone."
        type="delete"
        isLoading={deleteLoading}
      />
    </div>
  );
};

export default AffiliationRequests;
