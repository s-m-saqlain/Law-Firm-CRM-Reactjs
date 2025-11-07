import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import Swal from "sweetalert2";
import api from "../../services/auth.js";

const tabs = ["All", "Open", "Pending", "Closed"];

const FirmMatters = () => {
  const [selectedTab, setSelectedTab] = useState("All");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [matters, setMatters] = useState([]);
  const navigate = useNavigate();

  const fetchMatters = async () => {
    setLoading(true);
    try {
      const response = await api.get(
        `/api/firm_side/matter/dashboard/filter-matters-display?page=1&page_size=10`,
        { params: query ? { title: query } : {} }
      );
      if (response.data?.status && Array.isArray(response.data.data)) {
        setMatters(response.data.data);
      } else {
        setMatters([]);
        Swal.fire("Info", "No matters found.", "info");
      }
    } catch (error) {
      Swal.fire("Error", "Failed to fetch matters.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatters();
  }, [query]);

  const onAddMatter = () => {
    navigate("/firm/add-matter");
  };

  const navigateToEdit = (id) => {
    navigate(`/firm/add-matter?matterId=${id}`);
  };

  return (
    <main className="p-4 md:p-6">
      <header className="mb-4 md:mb-6 flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-xl md:text-2xl font-semibold text-gray-900">
          <span className="text-pretty">Matters</span>
        </h1>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
          onClick={onAddMatter}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Matter
        </button>
      </header>
      <section className="rounded-lg border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 p-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                className={`rounded-md px-3 py-1.5 text-sm border ${
                  selectedTab === tab
                    ? "bg-gray-900 text-white border-gray-900"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                }`}
                onClick={() => setSelectedTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="relative w-full md:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                type="text"
                placeholder="Search matters..."
                className="w-full rounded-md border border-gray-200 bg-white pl-9 pr-3 py-2 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
                aria-label="Search matters"
              />
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full border-t border-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr className="text-left text-gray-600">
                <th scope="col" className="px-4 py-3 font-medium w-36">
                  Actions
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Title
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Client
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Responsible Solicitor
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Originating Solicitor
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Responsible Staff
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Matter Notification
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-8">
                    <div className="flex justify-center items-center gap-2 text-gray-500 text-sm">
                      <svg
                        className="animate-spin h-5 w-5 text-blue-600"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 100 16v-4l-3 3 3 3v-4a8 8 0 01-8-8z"
                        ></path>
                      </svg>
                      Loading matters...
                    </div>
                  </td>
                </tr>
              ) : matters.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-4 py-10 text-center text-gray-600"
                  >
                    No matters found.
                  </td>
                </tr>
              ) : (
                matters.map((row) => (
                  <tr
                    key={row.id}
                    className="border-t border-gray-200 hover:bg-gray-50"
                  >
                    <td
                      className="px-4 py-3"
                      onClick={() => navigateToEdit(row.id)}
                    >
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-gray-700 hover:bg-gray-100"
                      >
                        Edit
                      </button>
                    </td>
                    <td className="px-4 py-3 text-gray-900 font-medium">
                      {row.title}
                    </td>
                    <td className="px-4 py-3 text-gray-900">
                      {row.contact_info?.full_name || "N/A"}
                    </td>
                    <td className="px-4 py-3 text-gray-900">
                      {row.responsible_solicitor_info?.lawyer_full_name ||
                        "N/A"}
                    </td>
                    <td className="px-4 py-3 text-gray-900">
                      {row.originating_solicitor_info?.lawyer_full_name ||
                        "N/A"}
                    </td>
                    <td className="px-4 py-3 text-gray-900">
                      {row.responsible_staff_info?.length ? (
                        row.responsible_staff_info
                          .map((s) => s.lawyer_full_name)
                          .join(", ")
                      ) : (
                        <span>N/A</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-900">
                      {row.staff_notification?.length ? (
                        row.staff_notification
                          .map((n) => n.lawyer_full_name)
                          .join(", ")
                      ) : (
                        <span>N/A</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
};

export default FirmMatters;
