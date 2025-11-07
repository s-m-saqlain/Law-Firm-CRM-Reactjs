import React, { useState } from "react";
import Swal from "sweetalert2";
import api from "../../../../../services/auth";
import LoadingSpinner from "../../../../../components/Modal/LoadingSpinner";

const NewMatterTypeModal = ({ isOpen, onClose, onMatterTypeAdded }) => {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
  });
  const [errors, setErrors] = useState({
    name: "",
    description: "",
  });

  const isFormValid = () => {
    return form.name && !errors.name && !errors.description;
  };

  const validateField = (field) => {
    const newErrors = { ...errors };
    switch (field) {
      case "name":
        newErrors.name = form.name ? "" : "Matter type name is required";
        break;
      case "description":
        newErrors.description = form.description
          ? ""
          : "Description is required";
        break;
      default:
        break;
    }
    setErrors(newErrors);
  };

  const validateForm = () => {
    validateField("name");
    validateField("description");
    return isFormValid();
  };

  const submitMatterType = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    setLoading(true);

    try {
      const response = await api.post("/api/firm_side/matter-type/create/", {
        name: form.name,
        description: form.description,
      });

      if (response.data.status) {
        Swal.fire({
          title: "Success",
          text: "Matter type added successfully!",
          icon: "success",
          confirmButtonColor: "#18181b",
        });
        onMatterTypeAdded({
          id: response.data.id,
          name: form.name,
          description: form.description,
        });
        resetForm();
        onClose();
      } else {
        Swal.fire({
          title: "Failed to Add Matter Type",
          text: response.data.message || "Something went wrong.",
          icon: "error",
          confirmButtonColor: "#18181b",
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Error",
        text:
          error.response?.data?.message ||
          error.message ||
          "Network error occurred.",
        icon: "error",
        confirmButtonColor: "#18181b",
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      name: "",
      description: "",
    });
    setErrors({
      name: "",
      description: "",
    });
  };

  const handleInputChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
    validateField(field);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <LoadingSpinner isLoading={loading} />
      <div className="bg-white rounded-lg w-full max-w-md max-h-[80vh] flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-zinc-800 p-4">
            Add New Matter Type
          </h2>
          <button
            onClick={onClose}
            className="text-zinc-600 hover:text-zinc-800 px-4"
          >
            <svg
              className="h-6 w-6"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form
          onSubmit={submitMatterType}
          className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-zinc-400 scrollbar-track-zinc-100"
        >
          <div className="mb-4">
            <label className="mb-1 block text-sm text-zinc-600">
              Matter Type Name *
            </label>
            <input
              value={form.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              type="text"
              placeholder="Enter matter type name"
              className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 ${
                errors.name ? "border-red-500" : ""
              }`}
            />
            {errors.name && (
              <span className="text-red-500 text-xs mt-1">{errors.name}</span>
            )}
          </div>

          <div className="mb-4">
            <label className="mb-1 block text-sm text-zinc-600">
              Description *
            </label>
            <textarea
              value={form.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Enter description"
              className={`h-24 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 ${
                errors.description ? "border-red-500" : ""
              }`}
            />
            {errors.description && (
              <span className="text-red-500 text-xs mt-1">
                {errors.description}
              </span>
            )}
          </div>

          <div className="flex justify-end gap-3 p-4 border-t bg-white sticky -bottom-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md bg-zinc-200 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
              disabled={!isFormValid()}
            >
              Save Matter Type
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewMatterTypeModal;
