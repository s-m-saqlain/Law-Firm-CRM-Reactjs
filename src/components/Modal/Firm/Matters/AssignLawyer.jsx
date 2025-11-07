import React, { useState, useEffect, useMemo } from "react";
import Swal from "sweetalert2";
import api from "../../../../services/auth.js";
import LoadingSpinner from "../../../../components/Modal/LoadingSpinner.jsx";

const AssignLawyer = ({ matterId, goBack, saveAndNext }) => {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    responsibleSolicitor_id: null,
    responsibleStaff_id: null,
    originatingSolicitor_id: null,
  });
  const [errors, setErrors] = useState({
    responsibleSolicitor: "",
  });
  const [dropdownOpen, setDropdownOpen] = useState({
    responsibleSolicitor: false,
    responsibleStaff: false,
    originatingSolicitor: false,
  });
  const [selectedResponsibleSolicitor, setSelectedResponsibleSolicitor] =
    useState(null);
  const [selectedResponsibleStaff, setSelectedResponsibleStaff] =
    useState(null);
  const [selectedOriginatingSolicitor, setSelectedOriginatingSolicitor] =
    useState(null);
  const [lawyers, setLawyers] = useState([]);

  const filteredLawyers = useMemo(() => lawyers, [lawyers]);

  const toggleDropdown = (type) => {
    setDropdownOpen({
      responsibleSolicitor: false,
      responsibleStaff: false,
      originatingSolicitor: false,
      [type]: !dropdownOpen[type],
    });
  };

  const selectLawyer = (lawyer, type) => {
    if (type === "responsibleSolicitor") {
      setSelectedResponsibleSolicitor(lawyer);
      setForm({ ...form, responsibleSolicitor_id: lawyer.lawyer_id });
    } else if (type === "responsibleStaff") {
      setSelectedResponsibleStaff(lawyer);
      setForm({ ...form, responsibleStaff_id: lawyer.lawyer_id });
    } else if (type === "originatingSolicitor") {
      setSelectedOriginatingSolicitor(lawyer);
      setForm({ ...form, originatingSolicitor_id: lawyer.lawyer_id });
    }
    setDropdownOpen({
      responsibleSolicitor: false,
      responsibleStaff: false,
      originatingSolicitor: false,
    });
    validateField(type);
  };

  const isSelected = (lawyer, type) => {
    if (type === "responsibleSolicitor" && selectedResponsibleSolicitor) {
      return lawyer.lawyer_id === selectedResponsibleSolicitor.lawyer_id;
    }
    if (type === "responsibleStaff" && selectedResponsibleStaff) {
      return lawyer.lawyer_id === selectedResponsibleStaff.lawyer_id;
    }
    if (type === "originatingSolicitor" && selectedOriginatingSolicitor) {
      return lawyer.lawyer_id === selectedOriginatingSolicitor.lawyer_id;
    }
    return false;
  };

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
            email: lawyer.email,
            mobile_number: lawyer.mobile_number,
            role_name: lawyer.role_name,
          }))
        );
      } else {
        Swal.fire({
          text: response.data.message || "Something went wrong.",
          icon: "error",
          toast: true,
          position: "bottom-end",
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: "white",
          color: "black",
        });
      }
    } catch (error) {
      Swal.fire({
        text: error.message || "Network error occurred.",
        icon: "error",
        toast: true,
        position: "bottom-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        background: "white",
        color: "black",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignedLawyers = async () => {
    setLoading(true);
    try {
      const response = await api.get(
        `/api/firm_side/matter/creation/retrieve-assigned-lawyers/?matter_id=${matterId}`
      );
      if (response.data.status) {
        const assignedLawyers = response.data.data;
        assignedLawyers.forEach((lawyer) => {
          const lawyerData = lawyers.find(
            (l) => l.lawyer_id === lawyer.lawyer
          ) || {
            id: lawyer.lawyer_info.id,
            lawyer_id: lawyer.lawyer_info.lawyer_id,
            full_name: lawyer.lawyer_info.full_name,
            email: lawyer.lawyer_info.email,
            mobile_number: lawyer.lawyer_info.mobile_number,
            role_name: lawyer.lawyer_info.role_name,
          };
          if (lawyer.role_name === "RESPONSIBLE_SOLICITOR") {
            setSelectedResponsibleSolicitor(lawyerData);
            setForm((prev) => ({
              ...prev,
              responsibleSolicitor_id: lawyerData.lawyer_id,
            }));
          } else if (lawyer.role_name === "RESPONSIBLE_STAFF") {
            setSelectedResponsibleStaff(lawyerData);
            setForm((prev) => ({
              ...prev,
              responsibleStaff_id: lawyerData.lawyer_id,
            }));
          } else if (lawyer.role_name === "ORIGINATING_SOLICITOR") {
            setSelectedOriginatingSolicitor(lawyerData);
            setForm((prev) => ({
              ...prev,
              originatingSolicitor_id: lawyerData.lawyer_id,
            }));
          }
        });
      }
    } catch (error) {
      Swal.fire({
        text: error.message || "Network error occurred.",
        icon: "error",
        toast: true,
        position: "bottom-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        background: "white",
        color: "black",
      });
    } finally {
      setLoading(false);
    }
  };

  const validateField = (field) => {
    if (field === "responsibleSolicitor") {
      setErrors((prev) => ({
        ...prev,
        responsibleSolicitor: form.responsibleSolicitor_id
          ? ""
          : "Responsible solicitor is required",
      }));
    }
  };

  const submitAssignLawyer = async (e) => {
    e.preventDefault();
    validateField("responsibleSolicitor");
    if (errors.responsibleSolicitor) {
      Swal.fire({
        text: errors.responsibleSolicitor,
        icon: "error",
        toast: true,
        position: "bottom-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        background: "white",
        color: "black",
      });
      return;
    }
    setLoading(true);
    try {
      const assignLawyers = [];
      if (form.responsibleSolicitor_id) {
        assignLawyers.push({
          lawyer: form.responsibleSolicitor_id,
          role: "RESPONSIBLE_SOLICITOR",
        });
      }
      if (form.responsibleStaff_id) {
        assignLawyers.push({
          lawyer: form.responsibleStaff_id,
          role: "RESPONSIBLE_STAFF",
        });
      }
      if (form.originatingSolicitor_id) {
        assignLawyers.push({
          lawyer: form.originatingSolicitor_id,
          role: "ORIGINATING_SOLICITOR",
        });
      }

      const payload = {
        matter_id: matterId,
        assign_lawyers: assignLawyers,
      };

      const response = await api.post(
        "/api/firm_side/matter/creation/assign-lawyers/",
        payload
      );

      if (response.data.status) {
        Swal.fire({
          text: "Lawyers assigned successfully!",
          icon: "success",
          toast: true,
          position: "bottom-end",
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: "white",
          color: "black",
        });
        saveAndNext();
      } else {
        Swal.fire({
          text: response.data.message || "Something went wrong.",
          icon: "error",
          toast: true,
          position: "bottom-end",
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: "white",
          color: "black",
        });
      }
    } catch (error) {
      Swal.fire({
        text:
          error.response?.data?.message ||
          error.message ||
          "Network error occurred.",
        icon: "error",
        toast: true,
        position: "bottom-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        background: "white",
        color: "black",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLawyers();
    if (matterId) {
      fetchAssignedLawyers();
    }
  }, [matterId]);

  return (
    <div>
      <LoadingSpinner isLoading={loading} />
      <h2 className="mb-4 text-lg font-semibold text-zinc-800">
        Assign Lawyer
      </h2>
      <form onSubmit={submitAssignLawyer} className="grid grid-cols-1 gap-5">
        <div className="relative">
          <label className="mb-1 block text-sm text-zinc-600">
            Responsible Solicitor *
          </label>
          <div
            onClick={() => toggleDropdown("responsibleSolicitor")}
            className={`flex items-center justify-between h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-800 cursor-pointer ${
              errors.responsibleSolicitor ? "border-red-500" : ""
            }`}
          >
            <span>
              {selectedResponsibleSolicitor?.full_name ||
                "Select responsible solicitor"}
            </span>
            <svg
              className="h-4 w-4 text-zinc-600"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
          {errors.responsibleSolicitor && (
            <span className="text-red-500 text-xs mt-1">
              {errors.responsibleSolicitor}
            </span>
          )}
          {dropdownOpen.responsibleSolicitor && (
            <div className="absolute z-10 mt-1 w-full rounded-md border border-zinc-200 bg-white shadow-lg">
              <ul className="max-h-56 overflow-y-auto">
                {filteredLawyers.map((lawyer) => (
                  <li
                    key={lawyer.id}
                    onClick={() => selectLawyer(lawyer, "responsibleSolicitor")}
                    className={`p-2 text-sm cursor-pointer hover:bg-zinc-100 text-zinc-800 ${
                      isSelected(lawyer, "responsibleSolicitor")
                        ? "bg-blue-100"
                        : ""
                    }`}
                  >
                    {lawyer.full_name || "Unnamed Lawyer"}
                  </li>
                ))}
                {filteredLawyers.length === 0 && (
                  <li className="p-3 text-sm text-center text-zinc-500">
                    No result found
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="relative">
          <label className="mb-1 block text-sm text-zinc-600">
            Responsible Staff
          </label>
          <div
            onClick={() => toggleDropdown("responsibleStaff")}
            className="flex items-center justify-between h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-800 cursor-pointer"
          >
            <span>
              {selectedResponsibleStaff?.full_name ||
                "Select responsible staff"}
            </span>
            <svg
              className="h-4 w-4 text-zinc-600"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
          {dropdownOpen.responsibleStaff && (
            <div className="absolute z-10 mt-1 w-full rounded-md border border-zinc-200 bg-white shadow-lg">
              <ul className="max-h-56 overflow-y-auto">
                {filteredLawyers.map((lawyer) => (
                  <li
                    key={lawyer.id}
                    onClick={() => selectLawyer(lawyer, "responsibleStaff")}
                    className={`p-2 text-sm cursor-pointer hover:bg-zinc-100 text-zinc-800 ${
                      isSelected(lawyer, "responsibleStaff")
                        ? "bg-blue-100"
                        : ""
                    }`}
                  >
                    {lawyer.full_name || "Unnamed Lawyer"}
                  </li>
                ))}
                {filteredLawyers.length === 0 && (
                  <li className="p-3 text-sm text-center text-zinc-500">
                    No result found
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="relative">
          <label className="mb-1 block text-sm text-zinc-600">
            Originating Solicitor
          </label>
          <div
            onClick={() => toggleDropdown("originatingSolicitor")}
            className="flex items-center justify-between h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-800 cursor-pointer"
          >
            <span>
              {selectedOriginatingSolicitor?.full_name ||
                "Select originating solicitor"}
            </span>
            <svg
              className="h-4 w-4 text-zinc-600"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
          {dropdownOpen.originatingSolicitor && (
            <div className="absolute z-10 mt-1 w-full rounded-md border border-zinc-200 bg-white shadow-lg">
              <ul className="max-h-56 overflow-y-auto">
                {filteredLawyers.map((lawyer) => (
                  <li
                    key={lawyer.id}
                    onClick={() => selectLawyer(lawyer, "originatingSolicitor")}
                    className={`p-2 text-sm cursor-pointer hover:bg-zinc-100 text-zinc-800 ${
                      isSelected(lawyer, "originatingSolicitor")
                        ? "bg-blue-100"
                        : ""
                    }`}
                  >
                    {lawyer.full_name || "Unnamed Lawyer"}
                  </li>
                ))}
                {filteredLawyers.length === 0 && (
                  <li className="p-3 text-sm text-center text-zinc-500">
                    No result found
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-1 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={goBack}
            className="rounded-md bg-zinc-200 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-300"
          >
            Back
          </button>
          <button
            type="submit"
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow hover:bg-zinc-800"
          >
            Save & Next
          </button>
        </div>
      </form>
    </div>
  );
};

export default AssignLawyer;
