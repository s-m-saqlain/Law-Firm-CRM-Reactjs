import React, { useState, useEffect, useMemo } from "react";
import Swal from "sweetalert2";
import api from "../../../../services/auth";
import LoadingSpinner from "../../../../components/Modal/LoadingSpinner";

const DocumentFolders = ({ matterId, onGoBack, onSaveAndNext }) => {
  const [loading, setLoading] = useState(false);
  const [folderRows, setFolderRows] = useState([]);

  const enabledRows = useMemo(
    () => folderRows.filter((row) => !row.isDisabled),
    [folderRows]
  );
  const disabledRows = useMemo(
    () => folderRows.filter((row) => row.isDisabled),
    [folderRows]
  );

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await api.get(
        "/api/firm_side/matter/document-folders/retrieve-folder-category/"
      );
      if (response.data.status) {
        return response.data.data;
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
        return [];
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
      return [];
    } finally {
      setLoading(false);
    }
  };

  const fetchExistingFolders = async () => {
    setLoading(true);
    try {
      const response = await api.get(
        `/api/firm_side/matter/creation/retrieve-document-folder/?matter_id=${matterId}`
      );
      if (response.data.status) {
        const existingFolders = response.data.data.map((folder) => ({
          folderName: folder.name,
          isOpen: false,
          categories: folderRows[0]?.categories || [],
          selectedCategory: { id: null, name: folder.category },
          isDisabled: true,
        }));
        setFolderRows([...enabledRows, ...existingFolders]);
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

  const toggleCategoryDropdown = (index, isEnabled) => {
    const globalIndex = isEnabled ? index : enabledRows.length + index;
    if (!folderRows[globalIndex].isDisabled) {
      setFolderRows((prev) =>
        prev.map((row, i) =>
          i === globalIndex ? { ...row, isOpen: !row.isOpen } : row
        )
      );
    }
  };

  const selectCategory = (index, category, isEnabled) => {
    const globalIndex = isEnabled ? index : enabledRows.length + index;
    setFolderRows((prev) =>
      prev.map((row, i) =>
        i === globalIndex
          ? { ...row, selectedCategory: category, isOpen: false }
          : row
      )
    );
  };

  const addFolderRow = () => {
    setFolderRows((prev) => [
      {
        folderName: "",
        isOpen: false,
        categories: prev[0]?.categories || [],
        selectedCategory: null,
        isDisabled: false,
      },
      ...prev,
    ]);
  };

  const saveAndNext = async () => {
    const validRows = enabledRows.filter(
      (row) => row.folderName.trim() && row.selectedCategory
    );
    setLoading(true);

    try {
      const payload = {
        matter: matterId,
        folders:
          validRows.map((row) => ({
            name: row.folderName,
            category: row.selectedCategory.id,
          })) || [],
      };

      const response = await api.post(
        "/api/firm_side/matter/creation/create-document-folder/",
        payload
      );

      if (response.data.status) {
        Swal.fire({
          text: "Document folders assigned successfully!",
          icon: "success",
          toast: true,
          position: "bottom-end",
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: "white",
          color: "black",
        });

        await fetchExistingFolders();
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
    const initialize = async () => {
      const categories = await fetchCategories();
      setFolderRows([
        {
          folderName: "",
          isOpen: false,
          categories: categories,
          selectedCategory: null,
          isDisabled: false,
        },
      ]);
      if (matterId) {
        await fetchExistingFolders();
      }
    };
    initialize();
  }, [matterId]);

  return (
    <div>
      <LoadingSpinner isLoading={loading} />
      <div className="flex justify-between items-center">
        <h2 className="mb-4 text-lg font-bold text-zinc-800">
          Document Folders
        </h2>
        <div>
          <button
            onClick={addFolderRow}
            className="rounded-md bg-[#E2F3FF] px-4 py-2 text-sm text-[#0761CA]"
          >
            + Add a document folder
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5 mt-8">
        <p className="text-sm font-normal border border-[#8EC5FF] rounded-lg bg-[#EFF6FF] py-3 px-4">
          Create folders within this matter to keep incoming files organized.
          <a href="" className="border-[#1C5DBD] border-b text-[#1C5DBD]">
            Learn more about Clio Documents
          </a>
        </p>

        {enabledRows.map((row, index) => (
          <div key={`enabled-${index}`} className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm text-zinc-600">
                Folder Name *
              </label>
              <input
                type="text"
                value={row.folderName}
                onChange={(e) =>
                  setFolderRows((prev) =>
                    prev.map((r, i) =>
                      i === index ? { ...r, folderName: e.target.value } : r
                    )
                  )
                }
                placeholder="Enter folder name"
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-800 outline-none focus:border-zinc-400"
                disabled={row.isDisabled}
              />
            </div>
            <div className="relative">
              <label className="mb-1 block text-sm text-zinc-600">
                Category *
              </label>
              <div
                onClick={() => toggleCategoryDropdown(index, true)}
                className={`flex items-center justify-between h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-800 cursor-pointer ${
                  row.isDisabled ? "pointer-events-none opacity-50" : ""
                }`}
              >
                <span>{row.selectedCategory?.name || "Select category"}</span>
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
              {row.isOpen && !row.isDisabled && (
                <div className="absolute z-10 mt-1 w-full rounded-md border border-zinc-200 bg-white shadow-lg">
                  <ul className="max-h-56 overflow-y-auto">
                    {row.categories.map((category) => (
                      <li
                        key={category.id}
                        onClick={() => selectCategory(index, category, true)}
                        className="p-2 text-sm cursor-pointer hover:bg-zinc-100 text-zinc-800"
                      >
                        {category.name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}

        {disabledRows.map((row, index) => (
          <div key={`disabled-${index}`} className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm text-zinc-600">
                Folder Name *
              </label>
              <input
                type="text"
                value={row.folderName}
                onChange={(e) =>
                  setFolderRows((prev) =>
                    prev.map((r, i) =>
                      i === enabledRows.length + index
                        ? { ...r, folderName: e.target.value }
                        : r
                    )
                  )
                }
                placeholder="Enter folder name"
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-800 outline-none focus:border-zinc-400"
                disabled={row.isDisabled}
              />
            </div>
            <div className="relative">
              <label className="mb-1 block text-sm text-zinc-600">
                Category *
              </label>
              <div
                onClick={() => toggleCategoryDropdown(index, false)}
                className={`flex items-center justify-between h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-800 cursor-pointer ${
                  row.isDisabled ? "pointer-events-none opacity-50" : ""
                }`}
              >
                <span>{row.selectedCategory?.name || "Select category"}</span>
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
              {row.isOpen && !row.isDisabled && (
                <div className="absolute z-10 mt-1 w-full rounded-md border border-zinc-200 bg-white shadow-lg">
                  <ul className="max-h-56 overflow-y-auto">
                    {row.categories.map((category) => (
                      <li
                        key={category.id}
                        onClick={() => selectCategory(index, category, false)}
                        className="p-2 text-sm cursor-pointer hover:bg-zinc-100 text-zinc-800"
                      >
                        {category.name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}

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

export default DocumentFolders;
