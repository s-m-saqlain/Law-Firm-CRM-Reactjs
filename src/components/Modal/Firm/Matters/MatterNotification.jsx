import React, { useState, useEffect, useMemo } from "react";
import Swal from "sweetalert2";
import api from "../../../../services/auth";
import LoadingSpinner from "../../../../components/Modal/LoadingSpinner";
import "./MatterNotification.css";

const MatterNotification = ({ matterId, goBack, saveAndNext }) => {
  const [loading, setLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [lawyers, setLawyers] = useState([]);
  const [selectedLawyers, setSelectedLawyers] = useState([]);
  const [errors, setErrors] = useState({ firmUsers: "" });

  const fetchLawyers = async () => {
    setLoading(true);
    try {
      const response = await api.get(
        "/api/firm_side/lawyer_manage/get_my_lawyers/"
      );
      if (response.data.status) {
        setLawyers(
          response.data.data.map((lawyer) => ({
            id: lawyer.id,
            lawyer_id: lawyer.lawyer_id,
            full_name: lawyer.full_name,
            first_name: lawyer.first_name,
            last_name: lawyer.last_name,
            email: lawyer.email,
            mobile_number: lawyer.mobile_number,
            role_name: lawyer.role_name || "Unknown Role",
          }))
        );
      }
    } catch (error) {
      Swal.fire({
        text: error.message,
        icon: "error",
        toast: true,
        position: "bottom-end",
        timer: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignedLawyerAccess = async () => {
    setLoading(true);
    try {
      const response = await api.get(
        `/api/firm_side/matter/creation/retrieve-lawyer-access/?matter_id=${matterId}`
      );
      if (response.data.status) {
        setSelectedLawyers(
          response.data.data
            .filter((l) => l.receive_notifications)
            .map((access) => ({
              lawyer_id: access.lawyer_info.lawyer_id,
              full_name: `${access.lawyer_info.first_name} ${access.lawyer_info.last_name}`,
              email: access.lawyer_info.email,
              mobile_number: access.lawyer_info.mobile_number,
              role_name: access.lawyer_info.role_name || "Unknown Role",
            }))
        );
      }
    } catch (error) {
      Swal.fire({
        text: error.message,
        icon: "error",
        toast: true,
        position: "bottom-end",
        timer: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredLawyers = useMemo(() => {
    return lawyers.filter((lawyer) =>
      lawyer.full_name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [lawyers, searchQuery]);

  const toggleLawyerSelection = (lawyer) => {
    setSelectedLawyers((prev) =>
      prev.some((l) => l.lawyer_id === lawyer.lawyer_id)
        ? prev.filter((l) => l.lawyer_id !== lawyer.lawyer_id)
        : [...prev, lawyer]
    );
    validateField();
  };

  const validateField = () => {
    setErrors({
      firmUsers:
        selectedLawyers.length > 0 ? "" : "At least one firm user is required",
    });
  };

  const submitFirmUsers = async () => {
    validateField();
    if (errors.firmUsers) {
      Swal.fire({
        text: errors.firmUsers,
        icon: "error",
        toast: true,
        position: "bottom-end",
        timer: 3000,
      });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        matter_id: matterId,
        access_list: selectedLawyers.map((lawyer) => ({
          lawyer: lawyer.lawyer_id,
          receive_notifications: true,
        })),
      };

      const response = await api.post(
        "/api/firm_side/matter/creation/set-lawyer-access/",
        payload
      );
      if (response.data.status) {
        Swal.fire({
          text: "Firm users assigned successfully!",
          icon: "success",
          toast: true,
          position: "bottom-end",
          timer: 3000,
        });
        saveAndNext();
      }
    } catch (error) {
      Swal.fire({
        text: error.response?.data?.message || "Error",
        icon: "error",
        toast: true,
        position: "bottom-end",
        timer: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLawyers();
    if (matterId) fetchAssignedLawyerAccess();
  }, [matterId]);

  return (
    <div>
      <LoadingSpinner isLoading={loading} />
      <h2 className="mb-4 text-lg font-bold text-zinc-800">
        Matter Notification
      </h2>
      <div className="grid grid-cols-1 gap-5">
        <p className="text-sm text-[#1C5DBD] font-normal border border-[#8EC5FF] rounded-lg bg-[#EFF6FF] py-3 px-4">
          Firm users that you select will receive notifications when the status
          of this matter changes...
        </p>

        <div className="relative">
          <label className="mb-1 block text-sm text-zinc-600">
            Select Firm Users *
          </label>
          <div
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className={`flex flex-wrap items-center gap-2 min-h-11 w-full rounded-md border px-3 py-2 cursor-pointer ${
              errors.firmUsers ? "border-red-500" : "border-zinc-300"
            } bg-white`}
          >
            {selectedLawyers.length > 0 ? (
              selectedLawyers.map((lawyer) => (
                <span
                  key={lawyer.lawyer_id}
                  className="flex items-center gap-1 bg-blue-100 px-2 py-1 rounded text-sm"
                >
                  {lawyer.full_name}
                  <svg
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLawyerSelection(lawyer);
                    }}
                    className="h-4 w-4 text-red-500 cursor-pointer"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </span>
              ))
            ) : (
              <span className="text-zinc-500">Select firm users</span>
            )}
            <svg
              className="h-4 w-4 ml-auto text-zinc-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
          {errors.firmUsers && (
            <span className="text-red-500 text-xs mt-1">
              {errors.firmUsers}
            </span>
          )}

          {dropdownOpen && (
            <div className="absolute z-10 mt-1 w-full rounded-md border border-zinc-200 bg-white shadow-lg">
              <div className="p-2 border-b">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search users..."
                  className="w-full rounded border px-2 py-1 text-sm outline-none"
                />
              </div>
              <ul className="max-h-56 overflow-y-auto">
                {filteredLawyers.map((lawyer) => (
                  <li
                    key={lawyer.lawyer_id}
                    onClick={() => toggleLawyerSelection(lawyer)}
                    className={`p-2 cursor-pointer hover:bg-zinc-100 ${
                      selectedLawyers.some(
                        (l) => l.lawyer_id === lawyer.lawyer_id
                      )
                        ? "bg-blue-50"
                        : ""
                    }`}
                  >
                    {lawyer.full_name}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-4 flex justify-end gap-3">
          <button
            onClick={goBack}
            className="px-4 py-2 bg-zinc-200 rounded hover:bg-zinc-300"
          >
            Back
          </button>
          <button
            onClick={submitFirmUsers}
            className="px-4 py-2 bg-zinc-900 text-white rounded hover:bg-zinc-800"
          >
            Save & Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default MatterNotification;
