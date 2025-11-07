import React, { useState } from "react";

const TimeEntryModal = ({ show, lawyers = [], onClose, onSave }) => {
  const [form, setForm] = useState({
    date1: "",
    hours1: 1,
    details1: "",
    date2: "",
    hours2: 1,
    details2: "",
    selectedLawyer: "",
    nonBillable: false,
    writtenOff: false,
    showOnBill: false,
  });

  const handleSave = () => {
    onSave({ ...form });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white w-full max-w-lg rounded-lg shadow-lg p-6 relative">
        <button
          className="absolute top-3 right-3 text-gray-500 hover:text-black text-xl"
          onClick={onClose}
        >
          ×
        </button>

        <h2 className="text-lg font-semibold mb-4">Add Time Entry for:</h2>
        <input
          type="text"
          className="w-full border rounded-md px-3 py-2 text-sm mb-3"
          placeholder="1h 12m, 1:12..."
        />

        <div className="space-y-4">
          <div className="flex space-x-2">
            <input
              type="date"
              className="border rounded-md px-3 py-2 text-sm w-1/2"
              name="date1"
              value={form.date1}
              onChange={handleInputChange}
            />
            <input
              type="number"
              className="border rounded-md px-3 py-2 text-sm w-1/2"
              name="hours1"
              value={form.hours1}
              onChange={handleInputChange}
              placeholder="Hours"
            />
          </div>
          <textarea
            className="border rounded-md px-3 py-2 w-full text-sm"
            rows="3"
            name="details1"
            value={form.details1}
            onChange={handleInputChange}
            placeholder="Enter details about this time entry"
          ></textarea>

          <select
            name="selectedLawyer"
            value={form.selectedLawyer}
            onChange={handleInputChange}
            className="border rounded-md px-3 py-2 text-sm w-full"
          >
            <option disabled value="">
              Select a lawyer
            </option>
            {lawyers.map((lawyer) => (
              <option key={lawyer.id} value={lawyer.id}>
                {lawyer.name}
              </option>
            ))}
          </select>

          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center space-x-3">
              <label className="flex items-center space-x-1 text-sm">
                <input
                  type="checkbox"
                  name="nonBillable"
                  checked={form.nonBillable}
                  onChange={handleInputChange}
                />
                <span>Non-billable</span>
              </label>
              <label className="flex items-center space-x-1 text-sm">
                <input
                  type="checkbox"
                  name="writtenOff"
                  checked={form.writtenOff}
                  onChange={handleInputChange}
                />
                <span>Written-off</span>
              </label>
              <label className="flex items-center space-x-1 text-sm">
                <input
                  type="checkbox"
                  name="showOnBill"
                  checked={form.showOnBill}
                  onChange={handleInputChange}
                />
                <span>Show this entry on the bill</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-2 mt-5">
            <button
              className="bg-[#312F31] text-white font-semibold text-sm px-3 py-1 rounded-md hover:bg-gray-800"
              onClick={handleSave}
            >
              Save Entry
            </button>
            <button
              className="bg-[#D1D5DC] border text-gray-900 text-sm px-3 py-1 rounded-md"
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimeEntryModal;
