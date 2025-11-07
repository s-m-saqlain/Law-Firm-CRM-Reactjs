import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import api from "../../services/auth.js";
import NewContactModal from "../../components/Modal/Firm/Matters/NewContact/NewContactModal.jsx";
import NewMatterTypeModal from "../../components/Modal/Firm/Matters/NewMatterType/NewMatterTypeModal.jsx";
import MatterNotification from "../../components/Modal/Firm/Matters/MatterNotification.jsx";
import RelatedContacts from "../../components/Modal/Firm/Matters/RelatedContacts.jsx";
import AssignLawyer from "../../components/Modal/Firm/Matters/AssignLawyer.jsx";
import BillingPreference from "../../components/Modal/Firm/Matters/BillingPreference.jsx";
import TaskLists from "../../components/Modal/Firm/Matters/TaskLists.jsx";
import DocumentFolders from "../../components/Modal/Firm/Matters/DocumentFolders.jsx";
import LoadingSpinner from "../../components/Modal/LoadingSpinner.jsx";

const steps = [
  "Matter Details",
  "Assign Lawyer",
  "Matter Notification",
  "Related Contacts",
  "Billing Preference",
  "Task Lists",
  "Document Folders",
];

const getRandomColor = () => {
  const colors = [
    "bg-orange-500",
    "bg-neutral-800",
    "bg-amber-500",
    "bg-blue-500",
    "bg-green-500",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

const AddMatter = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState("Matter Details");
  const [matterId, setMatterId] = useState(null);
  const [form, setForm] = useState({
    contact_id: null,
    practicing_area_id: null,
    title: "",
    summary: "",
    trialCount: "",
    stage: "",
    priority: "Low",
    startDate: "",
  });
  const [errors, setErrors] = useState({
    contact: "",
    practicing_area: "",
    title: "",
    summary: "",
    trialCount: "",
    stage: "",
    priority: "",
    startDate: "",
  });
  const [clientOpen, setClientOpen] = useState(false);
  const [clientSearch, setClientSearch] = useState("");
  const [selectedClient, setSelectedClient] = useState(null);
  const [clients, setClients] = useState([]);
  const [isNewContactModalOpen, setIsNewContactModalOpen] = useState(false);
  const [isNewMatterTypeModalOpen, setIsNewMatterTypeModalOpen] =
    useState(false);
  const [areaOpen, setAreaOpen] = useState(false);
  const [selectedArea, setSelectedArea] = useState(null);
  const [areas, setAreas] = useState([]);
  const relatedContactsRef = useRef(null);

  const currentStepIndex = useMemo(
    () => steps.indexOf(currentStep),
    [currentStep]
  );

  const fetchClients = async (query = "") => {
    setLoading(true);
    try {
      const url = query
        ? `/api/firm_side/contact-manage/search-contact/?query=${encodeURIComponent(
            query
          )}`
        : "/api/firm_side/contact-manage/search-contact/";
      const response = await api.get(url);
      if (response.data.status) {
        setClients(
          response.data.data.map((client) => ({
            id: client.id,
            first_name: client.first_name,
            last_name: client.last_name,
            fullName: `${client.first_name} ${client.last_name}`.trim(),
            type: client.get_role_display,
            email: client.email,
            phone_number: client.phone_number,
            color: getRandomColor(),
          }))
        );
      } else {
        Swal.fire({
          title: "Failed to Fetch Clients",
          text: response.data.message || "Something went wrong.",
          icon: "error",
          confirmButtonColor: "#18181b",
        });
        setClients([]);
      }
    } catch (error) {
      Swal.fire({
        title: "Error Fetching Clients",
        text: error.message || "Network error occurred.",
        icon: "error",
        confirmButtonColor: "#18181b",
      });
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPracticingAreas = async () => {
    setLoading(true);
    try {
      const response = await api.get(
        "/api/firm_side/matter/dashboard/get_practicing_area/"
      );
      if (response.data.status) {
        setAreas(response.data.data);
      } else {
        Swal.fire({
          title: "Failed to Fetch Practicing Areas",
          text: response.data.message || "Something went wrong.",
          icon: "error",
          confirmButtonColor: "#18181b",
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Error Fetching Practicing Areas",
        text: error.message || "Network error occurred.",
        icon: "error",
        confirmButtonColor: "#18181b",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMatterDetails = async (id) => {
    setLoading(true);
    try {
      const response = await api.get(
        `/api/firm_side/matter/creation/retrieve-matter-info/?matter_id=${id}`
      );
      if (response.data.status) {
        const data = response.data.data;
        setForm({
          contact_id: data.contact,
          practicing_area_id: data.practicing_area,
          title: data.title,
          summary: data.case_summary,
          trialCount: data.trial_count ? String(data.trial_count) : "",
          stage: data.stage,
          priority:
            data.priority_name.charAt(0).toUpperCase() +
            data.priority_name.slice(1).toLowerCase(),
          startDate: data.started_at.split("T")[0],
        });
        setSelectedClient({
          id: data.contact_info.id,
          first_name: data.contact_info.first_name,
          last_name: data.contact_info.last_name,
          fullName:
            `${data.contact_info.first_name} ${data.contact_info.last_name}`.trim(),
          type: data.contact_info.get_role_display,
          email: data.contact_info.email,
          phone_number: data.contact_info.phone_number,
          color: getRandomColor(),
        });
        setSelectedArea({
          id: data.practiceing_area_info.id,
          title: data.practiceing_area_info.title,
        });
      } else {
        Swal.fire({
          title: "Failed to Fetch Matter Details",
          text: response.data.message || "Something went wrong.",
          icon: "error",
          confirmButtonColor: "#18181b",
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Error Fetching Matter Details",
        text: error.message || "Network error occurred.",
        icon: "error",
        confirmButtonColor: "#18181b",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const matterIdParam = params.get("matterId");
    if (matterIdParam) {
      setMatterId(matterIdParam);
      fetchMatterDetails(matterIdParam);
    } else {
      setCurrentStep("Matter Details");
    }
    fetchClients();
    fetchPracticingAreas();
  }, [location.search]);

  const toggleClientDropdown = () => {
    setClientOpen(!clientOpen);
    if (!clientOpen) {
      setClientSearch("");
      fetchClients();
    }
  };

  const searchClients = () => {
    fetchClients(clientSearch);
  };

  const filteredClients = useMemo(() => {
    if (!clientSearch) return clients;
    return clients.filter(
      (client) =>
        client.fullName.toLowerCase().includes(clientSearch.toLowerCase()) ||
        client.email.toLowerCase().includes(clientSearch.toLowerCase())
    );
  }, [clients, clientSearch]);

  const selectClient = (client) => {
    setSelectedClient({
      id: client.id,
      first_name: client.first_name,
      last_name: client.last_name,
      fullName: client.fullName,
      type: client.type,
      email: client.email,
      phone_number: client.phone_number,
      color: client.color,
    });
    setForm({ ...form, contact_id: client.id });
    setClientOpen(false);
    validateField("contact");
  };

  const openNewContactModal = () => {
    setClientOpen(false);
    setIsNewContactModalOpen(true);
  };

  const closeNewContactModal = () => {
    setIsNewContactModalOpen(false);
  };

  const handleContactAdded = (newContact) => {
    const formattedContact = {
      id: newContact.id,
      first_name: newContact.first_name,
      last_name: newContact.last_name,
      fullName: `${newContact.first_name} ${newContact.last_name}`.trim(),
      type: newContact.type,
      email: newContact.email,
      phone_number: newContact.phone_number,
      color: getRandomColor(),
    };
    setClients([...clients, formattedContact]);
    if (currentStep === "Related Contacts" && relatedContactsRef.current) {
      relatedContactsRef.current.handleContactAdded(formattedContact);
    }
    setIsNewContactModalOpen(false);
  };

  const toggleAreaDropdown = () => {
    setAreaOpen(!areaOpen);
  };

  const selectArea = (area) => {
    setSelectedArea(area);
    setForm({ ...form, practicing_area_id: area.id });
    setAreaOpen(false);
    validateField("practicing_area");
  };

  // const openNewMatterTypeModal = () => {
  //   setAreaOpen(false);
  //   setIsNewMatterTypeModalOpen(true);
  // };

  const closeNewMatterTypeModal = () => {
    setIsNewMatterTypeModalOpen(false);
  };

  const handleMatterTypeAdded = (newMatterType) => {
    setAreas([...areas, newMatterType]);
    selectArea(newMatterType);
    setIsNewMatterTypeModalOpen(false);
  };

  const validateField = (field) => {
    const newErrors = { ...errors };

    switch (field) {
      case "contact":
        newErrors.contact = form.contact_id ? "" : "Client is required";
        break;
      case "practicing_area":
        newErrors.practicing_area = form.practicing_area_id
          ? ""
          : "Practicing area is required";
        break;
      case "title":
        newErrors.title = form.title.trim() ? "" : "Case title is required";
        break;
      case "summary":
        newErrors.summary = form.summary.trim() ? "" : "Summary is required";
        break;
      case "trialCount":
        const trialVal = form.trialCount;
        newErrors.trialCount =
          trialVal === "" || (Number(trialVal) >= 0 && !isNaN(trialVal))
            ? ""
            : "Trial count must be a non-negative number";
        break;
      case "stage":
        newErrors.stage = form.stage.trim() ? "" : "Stage is required";
        break;
      case "priority":
        newErrors.priority = form.priority ? "" : "Priority is required";
        break;
      case "startDate":
        newErrors.startDate = form.startDate ? "" : "Start date is required";
        break;
      default:
        break;
    }

    setErrors(newErrors);
  };

  const validateForm = () => {
    validateField("contact");
    validateField("practicing_area");
    validateField("title");
    validateField("summary");
    validateField("trialCount");
    validateField("stage");
    validateField("priority");
    validateField("startDate");
    const errorMessages = Object.values(errors).filter((error) => error !== "");
    if (errorMessages.length > 0) {
      Swal.fire({
        text: `Please fix the following errors:\n${errorMessages.join("\n")}`,
        icon: "error",
        toast: true,
        position: "bottom-end",
        showConfirmButton: false,
        timer: 5000,
        timerProgressBar: true,
        background: "white",
        color: "black",
      });
      return false;
    }
    return true;
  };

  const submitMatter = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);

    try {
      const payload = {
        practicing_area: form.practicing_area_id,
        contact: form.contact_id,
        title: form.title,
        case_summary: form.summary,
        trial_count: form.trialCount === "" ? 0 : parseInt(form.trialCount),
        stage: form.stage,
        priority: form.priority.toUpperCase(),
        started_at: form.startDate,
      };

      if (matterId) payload.matter_id = matterId;

      let response;
      if (matterId) {
        response = await api.patch(
          `/api/firm_side/matter/creation/update-matter-info/?matter_id=${matterId}`,
          payload
        );
      } else {
        response = await api.post(
          "/api/firm_side/matter/creation/create-matter-info/",
          payload
        );
      }

      if (response.data.status) {
        Swal.fire({
          text: "Matter details saved successfully!",
          icon: "success",
          toast: true,
          position: "bottom-end",
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: "white",
          color: "black",
        });
        if (!matterId) {
          setMatterId(response.data.data.id);
        }
        setCurrentStep("Assign Lawyer");
        navigate(
          `/firm/add-matter?matterId=${matterId || response.data.data.id}`
        );
        setCurrentStep("Assign Lawyer");
      } else {
        Swal.fire({
          title: "Failed to Save Matter",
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

  const goBack = () => {
    if (currentStep === "Assign Lawyer") {
      setCurrentStep("Matter Details");
      navigate(`/firm/add-matter?matterId=${matterId}`);
      if (matterId) fetchMatterDetails(matterId);
    }
  };

  const goToRelatedContacts = () => {
    setCurrentStep("Related Contacts");
    navigate(`/firm/add-matter?matterId=${matterId}`);
  };

  const goBackFromNotification = () => {
    if (currentStep === "Matter Notification") {
      setCurrentStep("Assign Lawyer");
      navigate(`/firm/add-matter?matterId=${matterId}`);
      if (matterId) fetchMatterDetails(matterId);
    }
  };

  const goBackFromRelatedContacts = () => {
    setCurrentStep("Matter Notification");
    navigate(`/firm/add-matter?matterId=${matterId}`);
  };

  const goToAssignLawyerNext = () => {
    setCurrentStep("Matter Notification");
    navigate(`/firm/add-matter?matterId=${matterId}`);
    if (matterId) fetchMatterDetails(matterId);
  };

  const goToBillingPreference = () => {
    setCurrentStep("Billing Preference");
    navigate(`/firm/add-matter?matterId=${matterId}`);
  };

  const goToTaskLists = () => {
    setCurrentStep("Task Lists");
    navigate(`/firm/add-matter?matterId=${matterId}`);
  };

  const goBackFromTaskLists = () => {
    setCurrentStep("Billing Preference");
    navigate(`/firm/add-matter?matterId=${matterId}`);
  };

  const goToDocumentFolders = () => {
    setCurrentStep("Document Folders");
    navigate(`/firm/add-matter?matterId=${matterId}`);
  };

  const goBackFromDocumentFolders = () => {
    setCurrentStep("Task Lists");
    navigate(`/firm/add-matter?matterId=${matterId}`);
  };

  const goToComplete = () => {
    Swal.fire({
      text: "Matter creation completed successfully!",
      icon: "success",
      toast: true,
      position: "bottom-end",
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      background: "white",
      color: "black",
    });
    navigate("/firm/matters");
  };

  return (
    <div>
      <LoadingSpinner isLoading={loading} />
      <h1 className="text-2xl font-bold text-zinc-800">Add Matter</h1>
      <div className="border-b border-zinc-200 my-3"></div>

      <main className="min-h-screen bg-zinc-50 text-zinc-900 rounded-lg">
        <section className="mx-auto w-full max-w-6xl px-4 py-2">
          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-[280px,1fr]">
            <aside className="relative rounded-xl bg-zinc-800 p-6 text-zinc-200 shadow">
              {currentStepIndex + 1}/7
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-7 top-16 bottom-6 w-px bg-zinc-600"
              />
              <ul className="mt-6 space-y-6">
                {steps.map((item, index) => (
                  <li key={item} className="relative pl-10">
                    <span
                      className={`absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full ${
                        index <= currentStepIndex
                          ? "border-2 border-white bg-white"
                          : "bg-zinc-500"
                      }`}
                    />
                    <span
                      className={
                        index <= currentStepIndex
                          ? "text-white"
                          : "text-zinc-300"
                      }
                    >
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </aside>

            <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
              {currentStep === "Matter Details" && (
                <div>
                  <h2 className="mb-4 text-lg font-semibold text-zinc-800">
                    Matter Details
                  </h2>
                  <form
                    onSubmit={submitMatter}
                    className="grid grid-cols-1 gap-5"
                  >
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div className="relative">
                        <label className="mb-1 block text-sm text-zinc-600">
                          Client *
                        </label>
                        <div
                          // onClick={toggleClientDropdown}
                          onClick={() => {
    toggleClientDropdown();
    validateField("contact"); 
  }}
                          className={`flex items-center justify-between h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-800 cursor-pointer ${
                            errors.contact ? "border-red-500" : ""
                          }`}
                        >
                          <span>
                            {selectedClient?.fullName || "Select client"}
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
                        {errors.contact && (
                          <span className="text-red-500 text-xs mt-1">
                            {errors.contact}
                          </span>
                        )}
                        {clientOpen && (
                          <div className="absolute z-10 mt-1 w-full rounded-md border border-zinc-200 bg-white shadow-lg">
                            <div className="p-2 border-b border-zinc-200">
                              <input
                                value={clientSearch}
                                onChange={(e) => {
                                  setClientSearch(e.target.value);
                                  searchClients();
                                }}
                                type="text"
                                placeholder="Search client..."
                                className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm outline-none focus:border-zinc-400"
                              />
                            </div>
                            <ul className="max-h-56 overflow-y-auto">
                              {filteredClients.map((client) => (
                                <li
                                  key={client.email}
                                  onClick={() => selectClient(client)}
                                  className="flex items-center gap-3 p-2 cursor-pointer hover:bg-zinc-100"
                                >
                                  <div
                                    className={`flex h-8 w-8 items-center justify-center rounded-full text-white font-medium ${client.color}`}
                                  >
                                    {client.fullName.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium text-zinc-800">
                                      {client.fullName}{" "}
                                      <span className="text-zinc-500 text-xs">
                                        ({client.type})
                                      </span>
                                    </div>
                                    <div className="text-xs text-zinc-500">
                                      {client.email}
                                    </div>
                                  </div>
                                </li>
                              ))}
                              {filteredClients.length === 0 && (
                                <li className="p-3 text-sm text-center text-zinc-500">
                                  No result found
                                </li>
                              )}
                            </ul>
                            <div
                              onClick={openNewContactModal}
                              className="flex items-center justify-center border-t border-zinc-200 p-2 text-sm text-zinc-700 cursor-pointer hover:bg-zinc-100"
                            >
                              + New Contact
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="relative">
                        <label className="mb-1 block text-sm text-zinc-600">
                          Practicing Area *
                        </label>
                        <div
                          // onClick={toggleAreaDropdown}
                          onClick={() => {
    toggleAreaDropdown();
    validateField("practicing_area"); 
  }}
                          className={`flex items-center justify-between h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-800 cursor-pointer ${
                            errors.practicing_area ? "border-red-500" : ""
                          }`}
                        >
                          <span>{selectedArea?.title || "Select area"}</span>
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
                        {errors.practicing_area && (
                          <span className="text-red-500 text-xs mt-1">
                            {errors.practicing_area}
                          </span>
                        )}
                        {areaOpen && (
                          <div className="absolute z-10 mt-1 w-full rounded-md border border-zinc-200 bg-white shadow-lg">
                            <ul className="max-h-56 overflow-y-auto">
                              {areas.map((area) => (
                                <li
                                  key={area.id}
                                  onClick={() => selectArea(area)}
                                  className="p-2 text-sm cursor-pointer hover:bg-zinc-100 text-zinc-800"
                                >
                                  {area.title}
                                </li>
                              ))}
                            </ul>
                            <div
                              // onClick={openNewMatterTypeModal}
                              className="flex items-center justify-center border-t border-zinc-200 p-2 text-sm text-zinc-700 cursor-pointer hover:bg-zinc-100"
                            >
                              + New Matter Type
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-sm text-zinc-600">
                        Case Title *
                      </label>
                      <input
                        value={form.title}
                        onChange={(e) => {
                          setForm({ ...form, title: e.target.value });
                          validateField("title");
                        }}
                        onFocus={() => validateField("title")}
                        type="text"
                        placeholder="Enter case title"
                        className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 ${
                          errors.title ? "border-red-500" : ""
                        }`}
                      />
                      {errors.title && (
                        <span className="text-red-500 text-xs mt-1">
                          {errors.title}
                        </span>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-sm text-zinc-600">
                        Summary *
                      </label>
                      <textarea
                        value={form.summary}
                        onChange={(e) => {
                          setForm({ ...form, summary: e.target.value });
                          validateField("summary");
                        }}
                        rows="4"
                        placeholder="Case summary"
                        className={`w-full rounded-md border border-zinc-300 bg-white p-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 ${
                          errors.summary ? "border-red-500" : ""
                        }`}
                      />
                      {errors.summary && (
                        <span className="text-red-500 text-xs mt-1">
                          {errors.summary}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-sm text-zinc-600">
                          Trial Count *
                        </label>
                        <input
                          value={form.trialCount}
                          onChange={(e) => {
                            const value = e.target.value;
                            setForm({
                              ...form,
                              trialCount:
                                value === ""
                                  ? ""
                                  : isNaN(value)
                                  ? 0
                                  : Math.max(0, parseInt(value)),
                            });
                            validateField("trialCount");
                          }}
                          type="number"
                          className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-zinc-400 ${
                            errors.trialCount ? "border-red-500" : ""
                          }`}
                        />
                        {errors.trialCount && (
                          <span className="text-red-500 text-xs mt-1">
                            {errors.trialCount}
                          </span>
                        )}
                      </div>
                      <div>
                        <label className="mb-1 block text-sm text-zinc-600">
                          Stage *
                        </label>
                        <input
                          value={form.stage}
                          onChange={(e) => {
                            setForm({ ...form, stage: e.target.value });
                            validateField("stage");
                          }}
                          type="text"
                          placeholder="e.g., In Court"
                          className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 ${
                            errors.stage ? "border-red-500" : ""
                          }`}
                        />
                        {errors.stage && (
                          <span className="text-red-500 text-xs mt-1">
                            {errors.stage}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-sm text-zinc-600">
                          Priority *
                        </label>
                        <select
                          value={form.priority}
                          onChange={(e) => {
                            setForm({ ...form, priority: e.target.value });
                            validateField("priority");
                          }}
                          onFocus={() => validateField("priority")}
                          className={`block h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-800 outline-none focus:border-zinc-400 ${
                            errors.priority ? "border-red-500" : ""
                          }`}
                        >
                          <option>Low</option>
                          <option>Medium</option>
                          <option>High</option>
                        </select>
                        {errors.priority && (
                          <span className="text-red-500 text-xs mt-1">
                            {errors.priority}
                          </span>
                        )}
                      </div>
                      <div>
                        <label className="mb-1 block text-sm text-zinc-600">
                          Start Date *
                        </label>
                        <input
                          value={form.startDate}
                          onChange={(e) => {
                            setForm({ ...form, startDate: e.target.value });
                            validateField("startDate");
                          }}
                          onFocus={() => validateField("startDate")}
                          type="date"
                          placeholder="mm/dd/yyyy"
                          className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 ${
                            errors.startDate ? "border-red-500" : ""
                          }`}
                        />
                        {errors.startDate && (
                          <span className="text-red-500 text-xs mt-1">
                            {errors.startDate}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-1 flex items-center justify-end gap-3">
                      <button
                        type="submit"
                        className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow hover:bg-zinc-800"
                      >
                        {matterId ? "Save & Update" : "Save & Next"}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {currentStep === "Assign Lawyer" && (
                <AssignLawyer
                  matterId={matterId}
                  goBack={goBack}
                  saveAndNext={goToAssignLawyerNext}
                />
              )}
              {currentStep === "Matter Notification" && (
                <MatterNotification
                  matterId={matterId}
                  goBack={goBackFromNotification}
                  saveAndNext={goToRelatedContacts}
                />
              )}
              {currentStep === "Related Contacts" && (
                <RelatedContacts
                  matterId={matterId}
                  goBack={goBackFromRelatedContacts}
                  saveAndNext={goToBillingPreference}
                  openNewContact={openNewContactModal}
                  ref={relatedContactsRef}
                />
              )}
              {currentStep === "Billing Preference" && (
                <BillingPreference
                  matterId={matterId}
                  goBack={goBackFromBillingPreference}
                  saveAndNext={goToTaskLists}
                />
              )}
              {currentStep === "Task Lists" && (
                <TaskLists
                  matterId={matterId}
                  goBack={goBackFromTaskLists}
                  saveAndNext={goToDocumentFolders}
                />
              )}
              {currentStep === "Document Folders" && (
                <DocumentFolders
                  matterId={matterId}
                  goBack={goBackFromDocumentFolders}
                  saveAndNext={goToComplete}
                />
              )}
            </section>
          </div>
        </section>

        <NewContactModal
          isOpen={isNewContactModalOpen}
          onClose={closeNewContactModal}
          onContactAdded={handleContactAdded}
        />
        <NewMatterTypeModal
          isOpen={isNewMatterTypeModalOpen}
          onClose={closeNewMatterTypeModal}
          onMatterTypeAdded={handleMatterTypeAdded}
        />
      </main>
    </div>
  );
};

export default AddMatter;
