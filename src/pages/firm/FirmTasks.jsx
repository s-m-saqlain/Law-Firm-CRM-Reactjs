import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import api from "../../services/auth";
import AddTimeModal from "../../components/Modal/Firm/Task/AddTimeModal.jsx";

const FirmTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPriority, setSelectedPriority] = useState("All Priorities");
  const [activeTab, setActiveTab] = useState("outstanding");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState("");
  const [lawyers, setLawyers] = useState([
    { id: 1, name: "John Smith" },
    { id: 2, name: "Sarah Johnson" },
  ]);

  const Toast = Swal.mixin({
    toast: true,
    position: "bottom-end",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    background: "#fff",
    color: "#000",
  });

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const status = activeTab === "outstanding" ? "OUTSTANDING" : "COMPLETED";
      let url = `/api/firm_side/lawyer/matter_task/filtered_list/?page=${currentPage}&status_display=${status}`;
      if (fromDate) url += `&from_date=${fromDate}`;
      if (toDate) url += `&to_date=${toDate}`;
      if (searchQuery) url += `&status=${encodeURIComponent(searchQuery)}`;
      if (selectedPriority !== "All Priorities")
        url += `&priority=${encodeURIComponent(selectedPriority)}`;
      const res = await api.get(url);
      if (res.data.status) {
        setTasks(res.data.data.results || res.data.data);
      } else {
        setTasks([]);
        Toast.fire({ icon: "warning", title: "No tasks found!" });
      }
    } catch (err) {
      setTasks([]);
      Toast.fire({ icon: "error", title: "Failed to load tasks!" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [activeTab, fromDate, toDate, searchQuery, selectedPriority, currentPage]);

  const markTaskAsCompleted = async (taskId) => {
    try {
      const payload = { task_id: taskId };
      const res = await api.patch(
        "/api/firm_side/lawyer/matter_task/mark-task-as-completed/",
        payload
      );
      if (res.data.status) {
        Toast.fire({ icon: "success", title: "Task marked as completed!" });
        await fetchTasks();
      } else {
        Toast.fire({
          icon: "error",
          title: "Failed to mark task as completed!",
        });
      }
    } catch (err) {
      Toast.fire({ icon: "error", title: "Error marking task as completed!" });
    }
  };

  const nextPage = () => {
    setCurrentPage(currentPage + 1);
  };

  const prevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const formatDate = (date) => {
    if (!date) return "-";
    const d = new Date(date);
    return d.toLocaleDateString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
    });
  };

  const clearFromDate = () => setFromDate("");
  const clearToDate = () => setToDate("");
  const openModal = () => setShowModal(true);
  const closeModal = () => setShowModal(false);
  const saveTimeEntry = (data) => {
    console.log("Saved time entry:", data);
    Toast.fire({ icon: "success", title: "Time entry saved successfully!" });
    closeModal();
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-[14px] font-semibold text-[#155DFC]">Tasks</h2>
        <div className="flex space-x-2">
          <button className="bg-black text-white text-sm font-semibold px-3 py-1 rounded">
            Tasks
          </button>
          <button className="bg-gray-100 text-black text-sm font-semibold px-3 py-1 rounded border">
            Task types
          </button>
          <button className="bg-gray-100 text-black text-sm font-semibold px-3 py-1 rounded border">
            Task lists
          </button>
          <button className="bg-gray-100 text-black text-sm font-semibold px-3 py-1 rounded border">
            New task
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 mb-4 bg-white p-3 rounded-md border">
        <div className="flex space-x-2 bg-gray-100 p-1 rounded-md">
          <button
            className={`px-3 py-1 rounded-md text-sm font-medium ${
              activeTab === "outstanding"
                ? "bg-white shadow text-black"
                : "text-gray-600 hover:text-black"
            }`}
            onClick={() => setActiveTab("outstanding")}
          >
            Outstanding
          </button>
          <button
            className={`px-3 py-1 rounded-md text-sm font-medium ${
              activeTab === "completed"
                ? "bg-white shadow text-black"
                : "text-gray-600 hover:text-black"
            }`}
            onClick={() => setActiveTab("completed")}
          >
            Completed
          </button>
        </div>
        <div className="relative flex items-center">
          <input
            type="date"
            className="border rounded-md px-2 py-1 text-sm"
            placeholder="From date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
          <button
            className={`ml-2 text-gray-500 ${
              !fromDate ? "opacity-50 cursor-not-allowed" : "hover:text-red-500"
            }`}
            disabled={!fromDate}
            onClick={clearFromDate}
          >
            🗑️
          </button>
        </div>
        <div className="relative flex items-center">
          <input
            type="date"
            className="border rounded-md px-2 py-1 text-sm"
            placeholder="To date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
          <button
            className={`ml-2 text-gray-500 ${
              !toDate ? "opacity-50 cursor-not-allowed" : "hover:text-red-500"
            }`}
            disabled={!toDate}
            onClick={clearToDate}
          >
            🗑️
          </button>
        </div>
        <div className="relative">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            type="text"
            placeholder="Search"
            className="border rounded-md px-3 py-1 text-sm w-44"
          />
          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
            🔍
          </span>
        </div>
        <select
          value={selectedPriority}
          onChange={(e) => setSelectedPriority(e.target.value)}
          className="border rounded-md px-2 py-1 text-sm text-gray-700"
        >
          <option>All Priorities</option>
          <option>HIGH</option>
          <option>MEDIUM</option>
          <option>LOW</option>
        </select>
      </div>
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gray-900"></div>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-lg border shadow-sm">
          <table className="min-w-full text-sm border-collapse">
            <thead className="bg-gray-50 text-gray-700 border-b text-left">
              <tr>
                <th className="p-3 border-r">Action</th>
                <th className="p-3 border-r">Due Date</th>
                <th className="p-3 border-r">Name & Description</th>
                <th className="p-3 border-r">Matter</th>
                <th className="p-3 border-r">Assigned Lawyer</th>
                <th className="p-3 border-r">Status</th>
                <th className="p-3 border-r">Priority</th>
                <th className="p-3">Total Time (hr)</th>
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center text-gray-500 py-6">
                    No tasks found.
                  </td>
                </tr>
              ) : (
                tasks.map((task, index) => (
                  <tr key={index} className="hover:bg-gray-50 border-b">
                    <td className="p-3">
                      <button
                        className="px-3 py-1 text-sm rounded-md border border-gray-300 bg-white hover:bg-gray-100 transition"
                        onClick={() => markTaskAsCompleted(task.id)}
                      >
                        Mark complete
                      </button>
                    </td>
                    <td className="p-3 text-red-500 font-semibold">
                      {formatDate(task.deadline)}
                    </td>
                    <td className="p-3">
                      <a
                        href="#"
                        className="text-blue-600 font-medium hover:underline"
                      >
                        {task.title}
                      </a>
                      <div className="text-gray-500 text-xs">
                        {task.description}
                      </div>
                    </td>
                    <td className="p-3 text-blue-600 hover:underline">
                      {task.matter_info.title}
                      <div className="text-xs text-gray-500">
                        Stage: {task.matter_info.stage}
                      </div>
                    </td>
                    <td className="p-3">
                      {task.assigned_lawyer_info.lawyer_name}
                    </td>
                    <td className="p-3 text-yellow-600 flex items-center space-x-1">
                      <span>🕒</span>
                      <span>{task.get_status_display}</span>
                    </td>
                    <td className="p-3 text-gray-600">
                      {task.get_priority_display}
                    </td>
                    <td className="p-3">
                      <button
                        className="px-3 py-1 text-sm border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50"
                        onClick={() => {
                          setSelectedTaskId(task.id);
                          openModal();
                        }}
                      >
                        + Add Time
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <div className="p-4 flex justify-between items-center text-sm text-gray-600 border-t bg-gray-50 rounded-b-lg">
            <div className="flex space-x-2">
              <button
                className="px-3 py-1 border rounded bg-white hover:bg-gray-100 disabled:opacity-50"
                disabled={currentPage === 1}
                onClick={prevPage}
              >
                ←
              </button>
              <button
                className="px-3 py-1 border rounded bg-white hover:bg-gray-100"
                onClick={nextPage}
              >
                →
              </button>
            </div>
            <div>
              Page {currentPage} of — Showing {tasks.length} tasks
            </div>
          </div>
        </div>
      )}
      <AddTimeModal
        show={showModal}
        taskId={selectedTaskId}
        lawyers={lawyers}
        onClose={closeModal}
        onSave={saveTimeEntry}
      />
    </div>
  );
};

export default FirmTasks;
