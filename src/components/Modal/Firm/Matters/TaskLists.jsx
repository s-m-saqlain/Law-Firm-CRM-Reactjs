import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import api from "../../../../services/auth";
import LoadingSpinner from "../../../../components/Modal/LoadingSpinner";

const TaskLists = ({ matterId, onGoBack, onSaveAndNext }) => {
  const [loading, setLoading] = useState(false);
  const [taskListDropdowns, setTaskListDropdowns] = useState([]);
  const [isNotifyAssignees, setIsNotifyAssignees] = useState(false);

  const fetchTaskLists = async (index, query = "") => {
    setLoading(true);
    try {
      const url = `/api/firm_side/task/list-manage/filter?page=1&page_size=10${
        query ? `&title=${encodeURIComponent(query)}` : ""
      }`;
      const response = await api.get(url);
      if (response.data.status) {
        setTaskListDropdowns((prev) =>
          prev.map((dropdown, i) =>
            i === index
              ? {
                  ...dropdown,
                  taskLists: response.data.data,
                  filteredTaskLists: response.data.data,
                }
              : dropdown
          )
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
        setTaskListDropdowns((prev) =>
          prev.map((dropdown, i) =>
            i === index
              ? { ...dropdown, taskLists: [], filteredTaskLists: [] }
              : dropdown
          )
        );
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
      setTaskListDropdowns((prev) =>
        prev.map((dropdown, i) =>
          i === index
            ? { ...dropdown, taskLists: [], filteredTaskLists: [] }
            : dropdown
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignedTaskLists = async () => {
    setLoading(true);
    try {
      const response = await api.get(
        `/api/firm_side/matter/creation/retrieve-task-list/?matter_id=${matterId}`
      );
      const initialDropdown = {
        isOpen: false,
        search: "",
        taskLists: [],
        filteredTaskLists: [],
        selected: null,
        isDisabled: false,
      };
      if (response.data.status && response.data.data.length > 0) {
        setTaskListDropdowns([
          initialDropdown,
          ...response.data.data.map((taskList) => ({
            isOpen: false,
            search: "",
            taskLists: [],
            filteredTaskLists: [],
            selected: taskList,
            isDisabled: true,
          })),
        ]);
      } else {
        setTaskListDropdowns([initialDropdown]);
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
      setTaskListDropdowns([
        {
          isOpen: false,
          search: "",
          taskLists: [],
          filteredTaskLists: [],
          selected: null,
          isDisabled: false,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggleTaskListDropdown = (index) => {
    if (!taskListDropdowns[index].isDisabled) {
      setTaskListDropdowns((prev) =>
        prev.map((dropdown, i) =>
          i === index ? { ...dropdown, isOpen: !dropdown.isOpen } : dropdown
        )
      );
      if (!taskListDropdowns[index].isOpen) {
        setTaskListDropdowns((prev) =>
          prev.map((dropdown, i) =>
            i === index ? { ...dropdown, search: "" } : dropdown
          )
        );
        fetchTaskLists(index);
      }
    }
  };

  const searchTaskLists = (index) => {
    const query = taskListDropdowns[index].search.trim();
    fetchTaskLists(index, query);
  };

  const selectTaskList = (index, taskList) => {
    setTaskListDropdowns((prev) =>
      prev.map((dropdown, i) =>
        i === index
          ? { ...dropdown, selected: taskList, isOpen: false }
          : dropdown
      )
    );
  };

  const addTaskListDropdown = () => {
    setTaskListDropdowns((prev) => [
      {
        isOpen: false,
        search: "",
        taskLists: [],
        filteredTaskLists: [],
        selected: null,
        isDisabled: false,
      },
      ...prev,
    ]);
  };

  const saveAndNext = async () => {
    const taskListIds = taskListDropdowns
      .filter((dropdown) => dropdown.selected && !dropdown.isDisabled)
      .map((dropdown) => dropdown.selected.id);
    setLoading(true);

    // Uncomment if validation is needed
    // if (taskListIds.length === 0) {
    //   Swal.fire({
    //     text: "Please select at least one task list.",
    //     icon: "error",
    //     toast: true,
    //     position: "bottom-end",
    //     showConfirmButton: false,
    //     timer: 3000,
    //     timerProgressBar: true,
    //     background: "white",
    //     color: "black",
    //   });
    //   setLoading(false);
    //   return;
    // }

    try {
      const payload = {
        matter_id: matterId,
        is_notify_assignes: isNotifyAssignees,
        task_list: taskListIds,
      };
      const response = await api.post(
        "/api/firm_side/matter/creation/assign-task-list/",
        payload
      );
      if (response.data.status) {
        Swal.fire({
          text: "Task lists assigned successfully!",
          icon: "success",
          toast: true,
          position: "bottom-end",
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: "white",
          color: "black",
        });
        onSaveAndNext();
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
    fetchAssignedTaskLists();
  }, [matterId]);

  return (
    <div>
      <LoadingSpinner isLoading={loading} />
      <h2 className="mb-4 text-lg font-bold text-zinc-800">Task Lists</h2>
      <div className="grid grid-cols-1 gap-5">
        <p className="text-sm text-[#1C5DBD] font-normal border border-[#8EC5FF] rounded-lg bg-[#EFF6FF] py-3 px-4">
          Configure task lists for this matter.
        </p>

        <div>
          <button
            onClick={addTaskListDropdown}
            className="rounded-md bg-zinc-700 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-600"
          >
            + Add Task List
          </button>
        </div>

        {taskListDropdowns.map((dropdown, index) => (
          <div key={index} className="relative">
            <label className="mb-1 block text-sm text-zinc-600">
              Task List *
            </label>
            <div
              onClick={() => toggleTaskListDropdown(index)}
              className={`flex items-center justify-between h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-800 cursor-pointer ${
                dropdown.isDisabled ? "pointer-events-none opacity-50" : ""
              }`}
            >
              <span>{dropdown.selected?.title || "Select task list"}</span>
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
            {dropdown.isOpen && !dropdown.isDisabled && (
              <div className="absolute z-10 mt-1 w-full rounded-md border border-zinc-200 bg-white shadow-lg">
                <div className="p-2 border-b border-zinc-200">
                  <input
                    type="text"
                    value={dropdown.search}
                    onChange={(e) =>
                      setTaskListDropdowns((prev) =>
                        prev.map((d, i) =>
                          i === index ? { ...d, search: e.target.value } : d
                        )
                      )
                    }
                    placeholder="Search task list..."
                    className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm outline-none focus:border-zinc-400"
                    onInput={() => searchTaskLists(index)}
                  />
                </div>
                <ul className="max-h-56 overflow-y-auto">
                  {dropdown.filteredTaskLists.map((taskList) => (
                    <li
                      key={taskList.id}
                      onClick={() => selectTaskList(index, taskList)}
                      className="p-2 text-sm cursor-pointer hover:bg-zinc-100 text-zinc-800"
                    >
                      {taskList.title}
                    </li>
                  ))}
                  {dropdown.search &&
                    dropdown.filteredTaskLists.length === 0 && (
                      <li className="p-3 text-sm text-center text-zinc-500">
                        No result found
                      </li>
                    )}
                </ul>
              </div>
            )}
          </div>
        ))}

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={isNotifyAssignees}
            onChange={(e) => setIsNotifyAssignees(e.target.checked)}
            className="h-4 w-4 text-zinc-600 border-zinc-300 rounded focus:ring-zinc-400"
          />
          <label className="text-sm text-zinc-600">
            Notify assignees when these tasks are created
          </label>
        </div>

        <div className="mt-1 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onGoBack}
            className="rounded-md bg-zinc-200 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-300"
          >
            Back
          </button>
          <button
            type="button"
            onClick={saveAndNext}
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow hover:bg-zinc-800"
          >
            Save & Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskLists;
