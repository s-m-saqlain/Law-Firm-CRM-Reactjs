import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import api from "../../../../../services/auth";
import LoadingSpinner from "../../../../../components/Modal/LoadingSpinner";

const NewContactModal = ({ isOpen, onClose, onContactAdded }) => {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    contactType: "Person",
    firstName: "",
    middleName: "",
    lastName: "",
    companyName: "",
    email: "",
    phoneNumber: "",
    address: {
      street: "",
      city: "",
      state: "",
      postal_code: "",
      country: "",
    },
  });
  const [errors, setErrors] = useState({
    contactType: "",
    firstName: "",
    companyName: "",
    email: "",
    phoneNumber: "",
    street: "",
    city: "",
    state: "",
    postal_code: "",
    country: "",
  });

  const isFormValid = () => {
    return (
      form.contactType &&
      (form.contactType === "Person" ? form.firstName : form.companyName) &&
      form.email &&
      form.phoneNumber &&
      !errors.contactType &&
      !errors.firstName &&
      !errors.companyName &&
      !errors.email &&
      !errors.phoneNumber &&
      !errors.street &&
      !errors.city &&
      !errors.state &&
      !errors.postal_code &&
      !errors.country
    );
  };

  const validateField = (field) => {
    const newErrors = { ...errors };
    switch (field) {
      case "contactType":
        newErrors.contactType = form.contactType
          ? ""
          : "Contact type is required";
        break;
      case "firstName":
        newErrors.firstName =
          form.contactType === "Person" && !form.firstName
            ? "First name is required"
            : "";
        break;
      case "companyName":
        newErrors.companyName =
          form.contactType === "Company" && !form.companyName
            ? "Company name is required"
            : "";
        break;
      case "email":
        newErrors.email = !form.email
          ? "Email is required"
          : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
          ? "Invalid email format"
          : "";
        break;
      case "phoneNumber":
        newErrors.phoneNumber = !form.phoneNumber
          ? "Phone number is required"
          : !/^\+?\d{10,15}$/.test(form.phoneNumber)
          ? "Invalid phone number format"
          : "";
        break;
      case "street":
        newErrors.street = "";
        break;
      case "city":
        newErrors.city = "";
        break;
      case "state":
        newErrors.state = "";
        break;
      case "postal_code":
        newErrors.postal_code = "";
        break;
      case "country":
        newErrors.country = "";
        break;
      default:
        break;
    }
    setErrors(newErrors);
  };

  const validateForm = () => {
    validateField("contactType");
    validateField("firstName");
    validateField("companyName");
    validateField("email");
    validateField("phoneNumber");
    validateField("street");
    validateField("city");
    validateField("state");
    validateField("postal_code");
    validateField("country");
    return isFormValid();
  };

  const submitContact = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    setLoading(true);

    try {
      const payload = {
        email: form.email,
        first_name: form.contactType === "Person" ? form.firstName : "",
        middle_name: form.contactType === "Person" ? form.middleName || "" : "",
        last_name: form.contactType === "Person" ? form.lastName || "" : "",
        phone_number: form.phoneNumber,
        role: form.contactType === "Person" ? "PERSON" : "COMPANY",
        address: {
          street: form.address.street || "",
          city: form.address.city || "",
          state: form.address.state || "",
          postal_code: form.address.postal_code || "",
          country: form.address.country || "",
        },
      };

      if (form.contactType === "Company") {
        payload.first_name = form.companyName;
      }

      const response = await api.post(
        "/api/firm_side/contact-manage/create-contact/",
        payload
      );

      if (response.data.status) {
        Swal.fire({
          title: "Success",
          text: "Contact added successfully!",
          icon: "success",
          confirmButtonColor: "#18181b",
        });
        const newContact = {
          id: response.data.id,
          first_name: form.contactType === "Person" ? form.firstName : "",
          last_name: form.contactType === "Person" ? form.lastName || "" : "",
          type: form.contactType === "Person" ? "PERSON" : "COMPANY",
          email: form.email,
          phone_number: form.phoneNumber,
        };
        onContactAdded(newContact);
        resetForm();
        onClose();
      } else {
        Swal.fire({
          title: "Failed to Add Contact",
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
      contactType: "Person",
      firstName: "",
      middleName: "",
      lastName: "",
      companyName: "",
      email: "",
      phoneNumber: "",
      address: {
        street: "",
        city: "",
        state: "",
        postal_code: "",
        country: "",
      },
    });
    setErrors({
      contactType: "",
      firstName: "",
      companyName: "",
      email: "",
      phoneNumber: "",
      street: "",
      city: "",
      state: "",
      postal_code: "",
      country: "",
    });
  };

  const handleInputChange = (field, value, nestedField = null) => {
    if (nestedField) {
      setForm((prev) => ({
        ...prev,
        [field]: {
          ...prev[field],
          [nestedField]: value,
        },
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
    validateField(nestedField || field);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <LoadingSpinner isLoading={loading} />
      <div className="bg-white rounded-lg w-full max-w-md max-h-[80vh] flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-zinc-800 p-4">
            Add New Contact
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
          onSubmit={submitContact}
          className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-zinc-400 scrollbar-track-zinc-100"
        >
          <div className="mb-4">
            <label className="mb-2 block text-sm text-zinc-600">
              Is this contact a person or a company?
            </label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="Person"
                  checked={form.contactType === "Person"}
                  onChange={(e) =>
                    handleInputChange("contactType", e.target.value)
                  }
                  className="text-zinc-900 focus:ring-zinc-400"
                  required
                />
                <span className="text-sm text-zinc-600">Person</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="Company"
                  checked={form.contactType === "Company"}
                  onChange={(e) =>
                    handleInputChange("contactType", e.target.value)
                  }
                  className="text-zinc-900 focus:ring-zinc-400"
                  required
                />
                <span className="text-sm text-zinc-600">Company</span>
              </label>
            </div>
            {errors.contactType && (
              <span className="text-red-500 text-xs mt-1">
                {errors.contactType}
              </span>
            )}
          </div>

          {form.contactType === "Person" && (
            <>
              <div className="mb-4">
                <label className="mb-1 block text-sm text-zinc-600">
                  First Name *
                </label>
                <input
                  value={form.firstName}
                  onChange={(e) =>
                    handleInputChange("firstName", e.target.value)
                  }
                  type="text"
                  placeholder="Enter first name"
                  className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 ${
                    errors.firstName ? "border-red-500" : ""
                  }`}
                />
                {errors.firstName && (
                  <span className="text-red-500 text-xs mt-1">
                    {errors.firstName}
                  </span>
                )}
              </div>

              <div className="mb-4">
                <label className="mb-1 block text-sm text-zinc-600">
                  Middle Name (Optional)
                </label>
                <input
                  value={form.middleName}
                  onChange={(e) =>
                    handleInputChange("middleName", e.target.value)
                  }
                  type="text"
                  placeholder="Enter middle name"
                  className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400"
                />
              </div>

              <div className="mb-4">
                <label className="mb-1 block text-sm text-zinc-600">
                  Last Name (Optional)
                </label>
                <input
                  value={form.lastName}
                  onChange={(e) =>
                    handleInputChange("lastName", e.target.value)
                  }
                  type="text"
                  placeholder="Enter last name"
                  className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400"
                />
              </div>
            </>
          )}

          {form.contactType === "Company" && (
            <div className="mb-4">
              <label className="mb-1 block text-sm text-zinc-600">
                Company Name *
              </label>
              <input
                value={form.companyName}
                onChange={(e) =>
                  handleInputChange("companyName", e.target.value)
                }
                type="text"
                placeholder="Enter company name"
                className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 ${
                  errors.companyName ? "border-red-500" : ""
                }`}
              />
              {errors.companyName && (
                <span className="text-red-500 text-xs mt-1">
                  {errors.companyName}
                </span>
              )}
            </div>
          )}

          <div className="mb-4">
            <label className="mb-1 block text-sm text-zinc-600">Email *</label>
            <input
              value={form.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              type="email"
              placeholder="Enter email address"
              className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 ${
                errors.email ? "border-red-500" : ""
              }`}
            />
            {errors.email && (
              <span className="text-red-500 text-xs mt-1">{errors.email}</span>
            )}
          </div>

          <div className="mb-4">
            <label className="mb-1 block text-sm text-zinc-600">
              Phone Number *
            </label>
            <input
              value={form.phoneNumber}
              onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
              type="tel"
              placeholder="03001234567"
              className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 ${
                errors.phoneNumber ? "border-red-500" : ""
              }`}
            />
            {errors.phoneNumber && (
              <span className="text-red-500 text-xs mt-1">
                {errors.phoneNumber}
              </span>
            )}
          </div>

          <div className="mb-4">
            <label className="mb-1 block text-sm text-zinc-600">
              Address (Optional)
            </label>
            <input
              value={form.address.street}
              onChange={(e) =>
                handleInputChange("address", e.target.value, "street")
              }
              type="text"
              placeholder="Street"
              className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 mb-2 ${
                errors.street ? "border-red-500" : ""
              }`}
            />
            {errors.street && (
              <span className="text-red-500 text-xs mt-1">{errors.street}</span>
            )}
            <input
              value={form.address.city}
              onChange={(e) =>
                handleInputChange("address", e.target.value, "city")
              }
              type="text"
              placeholder="City"
              className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 mb-2 ${
                errors.city ? "border-red-500" : ""
              }`}
            />
            {errors.city && (
              <span className="text-red-500 text-xs mt-1">{errors.city}</span>
            )}
            <input
              value={form.address.state}
              onChange={(e) =>
                handleInputChange("address", e.target.value, "state")
              }
              type="text"
              placeholder="State/Province"
              className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 mb-2 ${
                errors.state ? "border-red-500" : ""
              }`}
            />
            {errors.state && (
              <span className="text-red-500 text-xs mt-1">{errors.state}</span>
            )}
            <input
              value={form.address.postal_code}
              onChange={(e) =>
                handleInputChange("address", e.target.value, "postal_code")
              }
              type="text"
              placeholder="Postal Code"
              className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 mb-2 ${
                errors.postal_code ? "border-red-500" : ""
              }`}
            />
            {errors.postal_code && (
              <span className="text-red-500 text-xs mt-1">
                {errors.postal_code}
              </span>
            )}
            <input
              value={form.address.country}
              onChange={(e) =>
                handleInputChange("address", e.target.value, "country")
              }
              type="text"
              placeholder="Country"
              className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 ${
                errors.country ? "border-red-500" : ""
              }`}
            />
            {errors.country && (
              <span className="text-red-500 text-xs mt-1">
                {errors.country}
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
              Save Contact
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewContactModal;
