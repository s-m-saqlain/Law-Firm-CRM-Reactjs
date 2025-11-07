import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import api from "../../../../services/auth";
import NewContactModal from "../../../../components/Modal/Firm/Matters/NewContact/NewContactModal";
import LoadingSpinner from "../../../../components/Modal/LoadingSpinner";

const BillingPreference = ({ matterId, onGoBack, onSaveAndNext }) => {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    billingMethod: null,
    includeBudget: false,
    budgetAmount: null,
    includeExpenseInBudget: false,
    isSplitInvoice: false,
    payers: [],
    finalAmount: null,
  });
  const [errors, setErrors] = useState({
    billingMethod: "",
    budgetAmount: "",
    finalAmount: "",
    payers: [],
  });
  const [billingMethodOpen, setBillingMethodOpen] = useState(false);
  const [selectedBillingMethod, setSelectedBillingMethod] = useState(null);
  const [billingMethods] = useState(["Hourly", "Fixed Fee", "Contingency Fee"]);
  const [clients, setClients] = useState([]);
  const [isNewContactModalOpen, setIsNewContactModalOpen] = useState(false);
  const [activePayerIndex, setActivePayerIndex] = useState(null);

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

  const mapBillingMethodToApi = (method) => {
    const mapping = {
      Hourly: "HOURLY",
      "Fixed Fee": "FIXED_FEE",
      "Contingency Fee": "CONTINGENCY_FEE",
    };
    return mapping[method] || method;
  };

  const mapBillingMethodToDisplay = (method) => {
    if (!method) return "Select billing method";
    const mapping = {
      HOURLY: "Hourly",
      FIXED_FEE: "Fixed Fee",
      CONTINGENCY_FEE: "Contingency Fee",
    };
    return mapping[method] || method;
  };

  const fetchBillingPreferences = async () => {
    setLoading(true);
    try {
      const billingResponse = await api.get(
        `/api/firm_side/matter/creation/retrieve-billing-preference/?matter_id=${matterId}`
      );

      if (billingResponse.data.status) {
        const data = billingResponse.data.data;

        let contacts = [];
        try {
          const contactsResponse = await api.get(
            `/api/firm_side/matter/creation/search-contacts-with-matter-info/?matter_id=${matterId}`
          );
          if (contactsResponse.data.status) {
            contacts = contactsResponse.data.data;
          } else {
            Swal.fire({
              title: "Failed to Fetch Contacts",
              text:
                contactsResponse.data.message || "Unable to fetch contacts.",
              icon: "error",
              confirmButtonColor: "#18181b",
            });
          }
        } catch (error) {
          Swal.fire({
            title: "Error Fetching Contacts",
            text:
              error.response?.data?.message ||
              error.message ||
              "Network error occurred.",
            icon: "error",
            confirmButtonColor: "#18181b",
          });
        }

        setForm({
          billingMethod: data.billing_method_name || null,
          includeBudget: !!data.budget_amount,
          budgetAmount: data.budget_amount ? Number(data.budget_amount) : null,
          finalAmount: data.fixed_fee_amount
            ? Number(data.fixed_fee_amount)
            : null,
          includeExpenseInBudget: data.include_expense_in_budget || false,
          isSplitInvoice: data.is_split_invoice || false,
          payers: Array.isArray(data.recipients)
            ? data.recipients.map((recipient, index) => {
                const contact =
                  contacts.find((c) => c.id === recipient.contact_id) || {};
                const firstName = contact.first_name || "";
                const lastName = contact.last_name || "";
                let name = `${firstName} ${lastName}`.trim();
                if (!name) {
                  name =
                    contact.email ||
                    recipient.contact_id ||
                    `Client ${index + 1}`;
                }
                return {
                  selectedClient: {
                    id: recipient.contact_id || null,
                    name: name,
                    type: contact.get_role_display || contact.role || "Unknown",
                    email: contact.email || "",
                    phone_number: contact.phone_number || "",
                    color: getRandomColor(),
                  },
                  clientOpen: false,
                  clientSearch: "",
                  filteredClients: [],
                  invoicePortion: Number(recipient.invoice_portion) || null,
                };
              })
            : [],
        });

        setSelectedBillingMethod(
          mapBillingMethodToDisplay(data.billing_method_name || null)
        );

        setErrors({
          ...errors,
          payers: form.payers.map(() => ({ client: "", invoicePortion: "" })),
        });
      } else {
        Swal.fire({
          title: "Failed to Fetch Billing Preferences",
          text: billingResponse.data.message || "Something went wrong.",
          icon: "error",
          confirmButtonColor: "#18181b",
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Error Fetching Billing Preferences",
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

  const fetchClients = async (index, query = "") => {
    setLoading(true);
    try {
      const url = `/api/firm_side/matter/creation/search-contacts-with-matter-info/?matter_id=${matterId}${
        query ? `&query=${encodeURIComponent(query)}` : ""
      }`;
      const response = await api.get(url);
      if (response.data.status) {
        const newClients = response.data.data.map((client) => {
          const firstName = client.first_name || "";
          const lastName = client.last_name || "";
          let name = `${firstName} ${lastName}`.trim();
          if (!name) {
            name = client.email || client.id || "Unnamed Client";
          }
          return {
            id: client.id,
            name: name,
            type: client.get_role_display || client.role || "Unknown",
            email: client.email || "",
            phone_number: client.phone_number || "",
            color: getRandomColor(),
          };
        });
        setClients(newClients);
        setForm((prev) => {
          const newPayers = [...prev.payers];
          newPayers[index].filteredClients = newClients;
          return { ...prev, payers: newPayers };
        });
      } else {
        Swal.fire({
          title: "Failed to Fetch Clients",
          text: response.data.message || "Something went wrong.",
          icon: "error",
          confirmButtonColor: "#18181b",
        });
        setForm((prev) => {
          const newPayers = [...prev.payers];
          newPayers[index].filteredClients = [];
          return { ...prev, payers: newPayers };
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Error Fetching Clients",
        text: error.message || "Network error occurred.",
        icon: "error",
        confirmButtonColor: "#18181b",
      });
      setForm((prev) => {
        const newPayers = [...prev.payers];
        newPayers[index].filteredClients = [];
        return { ...prev, payers: newPayers };
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleBillingMethodDropdown = () => {
    setBillingMethodOpen(!billingMethodOpen);
  };

  const selectBillingMethod = (method) => {
    setSelectedBillingMethod(method);
    setForm({ ...form, billingMethod: mapBillingMethodToApi(method) });
    setBillingMethodOpen(false);
    validateField("billingMethod");
    if (method === "Fixed Fee") {
      setForm({
        ...form,
        billingMethod: mapBillingMethodToApi(method),
        includeBudget: false,
        budgetAmount: null,
        includeExpenseInBudget: false,
      });
    }
  };

  const toggleClientDropdown = (index) => {
    setForm((prev) => {
      const newPayers = [...prev.payers];
      newPayers[index].clientOpen = !newPayers[index].clientOpen;
      if (newPayers[index].clientOpen) {
        newPayers[index].clientSearch = "";
        fetchClients(index);
      }
      return { ...prev, payers: newPayers };
    });
  };

  const searchClients = (index, query) => {
    setForm((prev) => {
      const newPayers = [...prev.payers];
      newPayers[index].clientSearch = query;
      return { ...prev, payers: newPayers };
    });
    fetchClients(index, query);
  };

  const selectClient = (index, client) => {
    setForm((prev) => {
      const newPayers = [...prev.payers];
      newPayers[index].selectedClient = client;
      newPayers[index].clientOpen = false;
      return { ...prev, payers: newPayers };
    });
    validatePayerField(index, "client");
  };

  const openNewContactModal = (index) => {
    setActivePayerIndex(index);
    setForm((prev) => {
      const newPayers = [...prev.payers];
      newPayers[index].clientOpen = false;
      return { ...prev, payers: newPayers };
    });
    setIsNewContactModalOpen(true);
  };

  const closeNewContactModal = () => {
    setIsNewContactModalOpen(false);
    setActivePayerIndex(null);
  };

  const handleContactAdded = (newContact) => {
    const index = activePayerIndex;
    const firstName = newContact.first_name || "";
    const lastName = newContact.last_name || "";
    let name = `${firstName} ${lastName}`.trim();
    if (!name) {
      name = newContact.email || newContact.id || "Unnamed Client";
    }
    const newClient = {
      id: newContact.id,
      name: name,
      type: newContact.get_role_display || newContact.role || "Unknown",
      email: newContact.email || "",
      phone_number: newContact.phone_number || "",
      color: getRandomColor(),
    };
    setClients((prev) => [...prev, newClient]);
    if (index !== null) {
      setForm((prev) => {
        const newPayers = [...prev.payers];
        newPayers[index].filteredClients = [...clients, newClient];
        newPayers[index].selectedClient = newClient;
        newPayers[index].clientOpen = false;
        return { ...prev, payers: newPayers };
      });
      validatePayerField(index, "client");
    }
    setIsNewContactModalOpen(false);
  };

  const addPayer = () => {
    setForm((prev) => ({
      ...prev,
      payers: [
        ...prev.payers,
        {
          selectedClient: null,
          clientOpen: false,
          clientSearch: "",
          filteredClients: [...clients],
          invoicePortion: null,
        },
      ],
    }));
    setErrors((prev) => ({
      ...prev,
      payers: [...prev.payers, { client: "", invoicePortion: "" }],
    }));
    validateForm();
  };

  const validateField = (field) => {
    let newErrors = { ...errors };
    switch (field) {
      case "billingMethod":
        newErrors.billingMethod = form.billingMethod
          ? ""
          : "Billing method is required";
        break;
      case "budgetAmount":
        newErrors.budgetAmount =
          !form.includeBudget ||
          selectedBillingMethod === "Fixed Fee" ||
          (form.budgetAmount !== null &&
            form.budgetAmount !== "" &&
            form.budgetAmount >= 0)
            ? ""
            : "Budget amount is required and must be a non-negative number";
        break;
      case "finalAmount":
        newErrors.finalAmount =
          selectedBillingMethod !== "Fixed Fee" ||
          (form.finalAmount !== null &&
            form.finalAmount !== "" &&
            form.finalAmount >= 0)
            ? ""
            : "Final amount is required and must be a non-negative number";
        break;
      default:
        break;
    }
    setErrors(newErrors);
  };

  const validatePayerField = (index, field) => {
    const newErrors = { ...errors };
    if (!newErrors.payers[index]) {
      newErrors.payers[index] = { client: "", invoicePortion: "" };
    }
    switch (field) {
      case "client":
        newErrors.payers[index].client = form.payers[index].selectedClient
          ? ""
          : "Client is required";
        break;
      case "invoicePortion":
        newErrors.payers[index].invoicePortion =
          form.payers[index].invoicePortion !== null &&
          form.payers[index].invoicePortion !== "" &&
          form.payers[index].invoicePortion >= 0
            ? ""
            : "Invoice portion is required and must be a non-negative number";
        break;
      default:
        break;
    }
    setErrors(newErrors);
  };

  const validateForm = () => {
    validateField("billingMethod");
    if (selectedBillingMethod === "Fixed Fee") {
      validateField("finalAmount");
    } else {
      validateField("budgetAmount");
    }
    if (form.isSplitInvoice) {
      form.payers.forEach((payer, index) => {
        validatePayerField(index, "client");
        validatePayerField(index, "invoicePortion");
      });
    } else {
      setErrors((prev) => ({
        ...prev,
        payers: form.payers.map(() => ({ client: "", invoicePortion: "" })),
      }));
    }
    const isValid =
      errors.billingMethod === "" &&
      errors.budgetAmount === "" &&
      errors.finalAmount === "" &&
      (!form.isSplitInvoice ||
        errors.payers.every((payer) =>
          Object.values(payer).every((error) => error === "")
        ));
    return isValid;
  };

  const saveAndNext = async () => {
    if (!validateForm()) {
      const errorMessages = [];
      if (errors.billingMethod)
        errorMessages.push(`Billing Method: ${errors.billingMethod}`);
      if (errors.budgetAmount)
        errorMessages.push(`Budget Amount: ${errors.budgetAmount}`);
      if (errors.finalAmount)
        errorMessages.push(`Final Amount: ${errors.finalAmount}`);
      if (form.isSplitInvoice) {
        errors.payers.forEach((payer, index) => {
          const payerErrors = [];
          if (payer.client) payerErrors.push(`Client: ${payer.client}`);
          if (payer.invoicePortion)
            payerErrors.push(`Invoice Portion: ${payer.invoicePortion}`);
          if (payerErrors.length > 0) {
            errorMessages.push(`Payer ${index + 1}: ${payerErrors.join(", ")}`);
          }
        });
      }
      Swal.fire({
        text:
          errorMessages.length > 0
            ? errorMessages.join("; ")
            : "Please check all required fields",
        icon: "warning",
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
      const payload = {
        matter_id: String(matterId),
        billing_method: form.billingMethod,
        is_method_change_allowed: true,
        budget_amount: null,
        include_expense_in_budget:
          form.billingMethod === "HOURLY" ? form.includeExpenseInBudget : false,
        fixed_fee_amount: null,
        contingency_rate: null,
        is_split_invoice: form.isSplitInvoice,
        recipients: [],
      };

      if (form.billingMethod === "FIXED_FEE") {
        payload.fixed_fee_amount = form.finalAmount
          ? Number(form.finalAmount).toFixed(2)
          : null;
      } else if (form.billingMethod === "HOURLY") {
        if (
          form.includeBudget &&
          form.budgetAmount !== null &&
          form.budgetAmount !== ""
        ) {
          payload.budget_amount = Number(form.budgetAmount).toFixed(2);
        }
      }

      if (form.isSplitInvoice) {
        payload.recipients = form.payers.map((payer) => ({
          contact_id: String(payer.selectedClient?.id),
          invoice_portion: Number(payer.invoicePortion),
        }));
      }

      const response = await api.post(
        "/api/firm_side/matter/creation/set-billing-preference/",
        payload
      );

      if (response.data.status) {
        Swal.fire({
          text: "Billing preferences saved successfully!",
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
    fetchBillingPreferences();
  }, []);

  return (
    <div>
      <LoadingSpinner isLoading={loading} />
      <h2 className="mb-4 text-lg font-bold text-zinc-800">
        Billing Preference
      </h2>
      <div className="grid grid-cols-1 gap-5">
        <p className="text-sm text-[#1C5DBD] font-normal border border-[#8EC5FF] rounded-lg bg-[#EFF6FF] py-3 px-4">
          Configure billing preferences for this matter.
        </p>

        <div className="relative">
          <label className="mb-1 block text-sm text-zinc-600">
            Billing Method *
          </label>
          <div
            onClick={toggleBillingMethodDropdown}
            className="flex items-center justify-between h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-800 cursor-pointer"
          >
            <span>{selectedBillingMethod || "Select billing method"}</span>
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
          {billingMethodOpen && (
            <div className="absolute z-10 mt-1 w-full rounded-md border border-zinc-200 bg-white shadow-lg">
              <ul className="max-h-56 overflow-y-auto">
                {billingMethods.map((method) => (
                  <li
                    key={method}
                    onClick={() => selectBillingMethod(method)}
                    className="p-2 text-sm cursor-pointer hover:bg-zinc-100 text-zinc-800"
                  >
                    {method}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {errors.billingMethod && (
            <span className="text-red-500 text-xs mt-1">
              {errors.billingMethod}
            </span>
          )}
        </div>

        {selectedBillingMethod === "Fixed Fee" ? (
          <div>
            <label className="mb-1 block text-sm text-zinc-600">
              Final Amount *
            </label>
            <input
              type="number"
              value={form.finalAmount || ""}
              onChange={(e) => {
                setForm({
                  ...form,
                  finalAmount: e.target.value ? Number(e.target.value) : null,
                });
                validateField("finalAmount");
              }}
              placeholder="Enter final amount"
              className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 ${
                errors.finalAmount ? "border-red-500" : ""
              }`}
            />
            {errors.finalAmount && (
              <span className="text-red-500 text-xs mt-1">
                {errors.finalAmount}
              </span>
            )}
          </div>
        ) : (
          <div>
            <label className="flex items-center gap-2 text-sm text-zinc-600">
              <input
                type="checkbox"
                checked={form.includeBudget}
                onChange={(e) => {
                  setForm({ ...form, includeBudget: e.target.checked });
                  validateField("budgetAmount");
                }}
                className="h-4 w-4 rounded border-zinc-300 text-zinc-600 focus:ring-zinc-400"
              />
              Include budget
            </label>
            {form.includeBudget && (
              <div className="mt-4">
                <label className="mb-1 block text-sm text-zinc-600">
                  Budget Amount *
                </label>
                <input
                  type="number"
                  value={form.budgetAmount || ""}
                  onChange={(e) => {
                    setForm({
                      ...form,
                      budgetAmount: e.target.value
                        ? Number(e.target.value)
                        : null,
                    });
                    validateField("budgetAmount");
                  }}
                  placeholder="Enter budget amount"
                  className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 ${
                    errors.budgetAmount ? "border-red-500" : ""
                  }`}
                />
                {errors.budgetAmount && (
                  <span className="text-red-500 text-xs mt-1">
                    {errors.budgetAmount}
                  </span>
                )}
              </div>
            )}
            {form.includeBudget && (
              <div className="mt-4">
                <label className="flex items-center gap-2 text-sm text-zinc-600">
                  <input
                    type="checkbox"
                    checked={form.includeExpenseInBudget}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        includeExpenseInBudget: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-zinc-300 text-zinc-600 focus:ring-zinc-400"
                  />
                  Include expense in budget
                </label>
              </div>
            )}
          </div>
        )}

        <div>
          <label className="flex items-center gap-2 text-sm text-zinc-600">
            <input
              type="checkbox"
              checked={form.isSplitInvoice}
              onChange={(e) => {
                setForm({ ...form, isSplitInvoice: e.target.checked });
                validateForm();
              }}
              className="h-4 w-4 rounded border-zinc-300 text-zinc-600 focus:ring-zinc-400"
            />
            Split the invoices for this matter
          </label>
          {form.isSplitInvoice && (
            <div className="mt-4 space-y-4">
              {form.payers.map((payer, index) => (
                <div key={index} className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="mb-1 block text-sm text-zinc-600">
                      Select Client *
                    </label>
                    <div
                      onClick={() => toggleClientDropdown(index)}
                      className={`flex items-center justify-between h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-800 cursor-pointer ${
                        errors.payers[index]?.client ? "border-red-500" : ""
                      }`}
                    >
                      <span>
                        {payer.selectedClient?.name || "Select client"}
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
                    {errors.payers[index]?.client && (
                      <span className="text-red-500 text-xs mt-1">
                        {errors.payers[index].client}
                      </span>
                    )}
                    {payer.clientOpen && (
                      <div className="absolute z-10 mt-1 w-full rounded-md border border-zinc-200 bg-white shadow-lg">
                        <div className="p-2 border-b border-zinc-200">
                          <input
                            type="text"
                            value={payer.clientSearch}
                            onChange={(e) =>
                              searchClients(index, e.target.value)
                            }
                            placeholder="Search client..."
                            className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm outline-none focus:border-zinc-400"
                          />
                        </div>
                        <ul className="max-h-56 overflow-y-auto">
                          {payer.filteredClients.length > 0 ? (
                            payer.filteredClients.map((client) => (
                              <li
                                key={client.email || client.id}
                                onClick={() => selectClient(index, client)}
                                className="flex items-center gap-3 p-2 cursor-pointer hover:bg-zinc-100"
                              >
                                <div
                                  className={`flex h-8 w-8 items-center justify-center rounded-full text-white font-medium ${client.color}`}
                                >
                                  {client.name
                                    ? client.name.charAt(0).toUpperCase()
                                    : "?"}
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-zinc-800">
                                    {client.name || "Unnamed Client"}
                                    <span className="text-zinc-500 text-xs">
                                      ({client.type || "Unknown"})
                                    </span>
                                  </div>
                                  <div className="text-xs text-zinc-500">
                                    {client.email || "No email"}
                                  </div>
                                </div>
                              </li>
                            ))
                          ) : (
                            <li className="p-3 text-sm text-center text-zinc-500">
                              No result found
                            </li>
                          )}
                        </ul>
                        <div
                          onClick={() => openNewContactModal(index)}
                          className="flex items-center justify-center border-t border-zinc-200 p-2 text-sm text-zinc-700 cursor-pointer hover:bg-zinc-100"
                        >
                          + New Contact
                        </div>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="mb-1 block text-sm text-zinc-600">
                      Invoice Portion *
                    </label>
                    <input
                      type="number"
                      value={payer.invoicePortion || ""}
                      onChange={(e) => {
                        setForm((prev) => {
                          const newPayers = [...prev.payers];
                          newPayers[index].invoicePortion = e.target.value
                            ? Number(e.target.value)
                            : null;
                          return { ...prev, payers: newPayers };
                        });
                        validatePayerField(index, "invoicePortion");
                      }}
                      placeholder="Enter portion"
                      className={`h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400 ${
                        errors.payers[index]?.invoicePortion
                          ? "border-red-500"
                          : ""
                      }`}
                    />
                    {errors.payers[index]?.invoicePortion && (
                      <span className="text-red-500 text-xs mt-1">
                        {errors.payers[index].invoicePortion}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              <div>
                <button
                  onClick={addPayer}
                  className="rounded-md bg-[#E2F3FF] px-4 py-2 text-sm text-[#0761CA]"
                >
                  + Add payer
                </button>
              </div>
            </div>
          )}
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

        <NewContactModal
          isOpen={isNewContactModalOpen}
          onClose={closeNewContactModal}
          onContactAdded={handleContactAdded}
        />
      </div>
    </div>
  );
};

export default BillingPreference;
