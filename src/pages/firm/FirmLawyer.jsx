import React, { useState, useEffect, useMemo } from "react";
import Swal from "sweetalert2";
import api from "../../services/auth.js";
import AddLawyerModal from "../../components/Modal/AddLawyerModal.jsx";

const FirmLawyer = () => {
  const [lawyers, setLawyers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchLawyers = async () => {
    setLoading(true);
    try {
      const response = await api.get(
        "/api/firm_side/lawyer_manage/get_my_lawyers/"
      );
      if (response.data?.status && Array.isArray(response.data.data)) {
        setLawyers(response.data.data);
      } else {
        setLawyers([]);
        Swal.fire("No Data", "No lawyers found.", "info");
      }
    } catch (error) {
      Swal.fire("Error", "Failed to fetch lawyers.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLawyers();
  }, []);

  const filteredLawyers = useMemo(() => {
    return lawyers.filter((lawyer) =>
      lawyer.full_name?.toLowerCase().includes(search.toLowerCase())
    );
  }, [lawyers, search]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <span>🎓</span> Lawyers
      </h1>
      <div className="flex justify-between items-center mb-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          type="text"
          placeholder="Search..."
          className="border rounded-md px-3 py-2 w-64 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        <div className="flex gap-2">
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center gap-1"
          >
            <span>➕</span> Add Lawyer
          </button>
          <button className="border border-gray-300 rounded-md px-3 py-2 hover:bg-gray-100">
            Columns ▼
          </button>
        </div>
      </div>
      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full border-collapse text-sm text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 border text-center">#</th>
              <th className="px-4 py-2 border">Lawyer Name</th>
              <th className="px-4 py-2 border">Email</th>
              <th className="px-4 py-2 border">Specialization</th>
              <th className="px-4 py-2 border">Mobile Number</th>
              <th className="px-4 py-2 border text-center"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="text-center py-6">
                  <div className="flex items-center justify-center gap-2 text-gray-500 text-sm">
                    <svg
                      className="animate-spin h-5 w-5 text-blue-500"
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
                    Loading lawyers...
                  </div>
                </td>
              </tr>
            ) : filteredLawyers.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center text-gray-500 py-6">
                  No lawyers found.
                </td>
              </tr>
            ) : (
              filteredLawyers.map((lawyer, index) => (
                <tr key={lawyer.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 border text-center">{index + 1}</td>
                  <td className="px-4 py-2 border font-medium">
                    {lawyer.full_name}
                  </td>
                  <td className="px-4 py-2 border">{lawyer.email}</td>
                  <td className="px-4 py-2 border">
                    {lawyer.specialization ? lawyer.specialization : "N/A"}
                  </td>
                  <td className="px-4 py-2 border">
                    {lawyer.mobile_number ? lawyer.mobile_number : "N/A"}
                  </td>
                  <td className="px-4 py-2 border text-center">
                    <button
                      className="p-2 border rounded-md hover:bg-gray-100 transition"
                      title="Actions"
                    >
                      ⋮
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="flex justify-between items-center text-sm text-gray-500 mt-3">
        <p>0 of {lawyers.length} row(s) selected.</p>
        <div>
          <button
            className="border rounded-md px-3 py-1 mr-2 hover:bg-gray-100"
            disabled
          >
            Previous
          </button>
          <button
            className="border rounded-md px-3 py-1 hover:bg-gray-100"
            disabled
          >
            Next
          </button>
        </div>
      </div>
      <AddLawyerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSaved={fetchLawyers}
      />
    </div>
  );
};

export default FirmLawyer;
