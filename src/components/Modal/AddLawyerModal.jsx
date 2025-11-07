import React, { useState } from "react";
import Swal from "sweetalert2";
import api from "../../services/auth";

const AddLawyerModal = ({ isOpen, onClose, onSaved }) => {
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    mobile_number: "",
    specialization: "",
    experience_years: null,
  });

  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const err = {};

    if (!form.first_name) {
      err.first_name = "First name is required.";
    } else if (form.first_name.length < 4) {
      err.first_name = "First name must be at least 4 characters.";
    }

    if (!form.last_name) {
      err.last_name = "Last name is required.";
    } else if (form.last_name.length < 4) {
      err.last_name = "Last name must be at least 4 characters.";
    }

    if (!form.email) {
      err.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      err.email = "Please enter a valid email address.";
    }

    if (!form.mobile_number) {
      err.mobile_number = "Mobile number is required.";
    } else if (!/^\+?\d{10,15}$/.test(form.mobile_number)) {
      err.mobile_number = "Please enter a valid mobile number (10-15 digits).";
    }

    if (!form.specialization) {
      err.specialization = "Specialization is required.";
    }

    if (form.experience_years === null || form.experience_years === "") {
      err.experience_years = "Experience years is required.";
    } else if (form.experience_years < 0) {
      err.experience_years = "Experience years cannot be negative.";
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      Swal.fire(
        "Validation Error",
        "Please fix the errors in the form.",
        "warning"
      );
      return;
    }

    try {
      const payload = {
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        mobile_number: form.mobile_number,
        specialization: form.specialization,
        experience_years: form.experience_years,
      };

      const res = await api.post(
        "/api/firm_side/lawyer_manage/create_lawyer/",
        payload
      );

      if (res.data?.status) {
        Swal.fire("Success", "Lawyer added successfully!", "success");
        onSaved();
        closeModal();
      } else {
        Swal.fire(
          "Error",
          res.data?.message || "Failed to add lawyer.",
          "error"
        );
      }
    } catch (error) {
      Swal.fire(
        "Error",
        error?.response?.data?.message || "Failed to add lawyer.",
        "error"
      );
    }
  };

  const closeModal = () => {
    setForm({
      first_name: "",
      last_name: "",
      email: "",
      mobile_number: "",
      specialization: "",
      experience_years: null,
    });
    setErrors({});
    onClose();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "experience_years" ? Number(value) : value.trim(),
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg px-6 pt-6 w-full max-w-md relative max-h-[80vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <span>➕</span> Add New Lawyer
        </h2>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              First Name <span className="text-red-500">*</span>
            </label>
            <input
              name="first_name"
              value={form.first_name}
              onChange={handleInputChange}
              type="text"
              className="mt-1 block w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Enter first name"
            />
            {errors.first_name && (
              <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Last Name <span className="text-red-500">*</span>
            </label>
            <input
              name="last_name"
              value={form.last_name}
              onChange={handleInputChange}
              type="text"
              className="mt-1 block w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Enter last name"
            />
            {errors.last_name && (
              <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              name="email"
              value={form.email}
              onChange={handleInputChange}
              type="email"
              required
              className="mt-1 block w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Enter email"
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Mobile Number <span className="text-red-500">*</span>
            </label>
            <input
              name="mobile_number"
              value={form.mobile_number}
              onChange={handleInputChange}
              type="tel"
              className="mt-1 block w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Enter mobile number"
            />
            {errors.mobile_number && (
              <p className="text-red-500 text-xs mt-1">
                {errors.mobile_number}
              </p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Specialization <span className="text-red-500">*</span>
            </label>
            <input
              name="specialization"
              value={form.specialization}
              onChange={handleInputChange}
              type="text"
              className="mt-1 block w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Enter specialization"
            />
            {errors.specialization && (
              <p className="text-red-500 text-xs mt-1">
                {errors.specialization}
              </p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Experience (Years) <span className="text-red-500">*</span>
            </label>
            <input
              name="experience_years"
              value={form.experience_years ?? ""}
              onChange={handleInputChange}
              type="number"
              min="0"
              className="mt-1 block w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Enter years of experience"
            />
            {errors.experience_years && (
              <p className="text-red-500 text-xs mt-1">
                {errors.experience_years}
              </p>
            )}
          </div>

          <div className="sticky bottom-0 bg-white -mx-6 px-6 border-t">
            <div className="flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={closeModal}
                className="border border-gray-300 rounded-md px-4 py-2 mb-2 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 mb-2 rounded-md"
              >
                Save
              </button>
            </div>
          </div>
        </form>

        <button
          onClick={closeModal}
          className="absolute top-3 right-4 text-gray-500 hover:text-gray-800"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export default AddLawyerModal;
