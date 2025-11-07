import React, { useState, useEffect, useMemo } from "react";
import Swal from "sweetalert2";
import api from "../../../../services/auth";
import LoadingSpinner from "../../../../components/Modal/LoadingSpinner";

const RelatedContacts = ({
  matterId,
  onGoBack,
  onSaveAndNext,
  onOpenNewContact,
}) => {
  const [loading, setLoading] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [contactOptions, setContactOptions] = useState([]);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState([]);
  const [searchQueries, setSearchQueries] = useState([]);
  const [errors, setErrors] = useState([]);
  const [newContactIndex, setNewContactIndex] = useState(null);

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

  const fetchContacts = async (query = "", index) => {
    setLoading(true);
    try {
      const url = `/api/firm_side/matter/creation/search-contacts-with-matter-info?matter_id=${matterId}${
        query ? `&query=${encodeURIComponent(query)}` : ""
      }`;

      const response = await api.get(url);
      if (response.data.status) {
        const rawData = response.data.data;
        setContactOptions(
          rawData.map((contact) => ({
            id: contact.id,
            name: `${contact.first_name || ""} ${
              contact.last_name || ""
            }`.trim(),
            get_role_display: contact.get_role_display || "Person",
            email: contact.email || "",
            phone_number: contact.phone_number || "",
            is_primary_contact: contact.is_primary_contact || false,
            is_related_contact: contact.is_related_contact || false,
            color: getRandomColor(),
          }))
        );
      } else {
        setContactOptions([]);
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
      setContactOptions([]);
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

  const fetchRelatedContacts = async () => {
    setLoading(true);
    try {
      const response = await api.get(
        `/api/firm_side/matter/creation/retrieve-related-contact/?matter_id=${matterId}`
      );
      if (response.data.status) {
        setContacts(
          response.data.data.map((contact) => ({
            contact_id: contact.contact,
            relationship: contact.relationship || "",
            bill_recipient: contact.bill_recipient || false,
          }))
        );
        setSelectedContacts(
          response.data.data.map((contact) => {
            const info = contact.contact_info;
            return {
              id: info.id,
              name: `${info.first_name || ""} ${info.last_name || ""}`.trim(),
              get_role_display: info.get_role_display || "Person",
              email: info.email || "",
              phone_number: info.phone_number || "",
              is_primary_contact: info.is_primary_contact || false,
              is_related_contact: info.is_related_contact || false,
              color: getRandomColor(),
            };
          })
        );
        setDropdownOpen(response.data.data.map(() => false));
        setSearchQueries(response.data.data.map(() => ""));
        setErrors(response.data.data.map(() => ({ contact: "" })));
      } else {
        if (contacts.length === 0) {
          addContact();
        }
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
      if (contacts.length === 0) {
        addContact();
      }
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

  const toggleDropdown = (index) => {
    setDropdownOpen((prev) =>
      prev.map((open, i) => (i === index ? !open : open))
    );
    if (!dropdownOpen[index]) {
      setSearchQueries((prev) => prev.map((q, i) => (i === index ? "" : q)));
      fetchContacts("", index);
    }
  };

  const searchContacts = (index) => {
    fetchContacts(searchQueries[index], index);
  };

  const filteredContacts = useMemo(() => {
    return contacts.map((_, index) => {
      if (!searchQueries[index]) return contactOptions;
      return contactOptions.filter(
        (contact) =>
          contact.name
            .toLowerCase()
            .includes(searchQueries[index].toLowerCase()) ||
          contact.email
            .toLowerCase()
            .includes(searchQueries[index].toLowerCase())
      );
    });
  }, [contacts, searchQueries, contactOptions]);

  const selectContact = (contact, index) => {
    if (contact.is_primary_contact) return;
    setSelectedContacts((prev) =>
      prev.map((c, i) => (i === index ? contact : c))
    );
    setContacts((prev) =>
      prev.map((c, i) => (i === index ? { ...c, contact_id: contact.id } : c))
    );
    setDropdownOpen((prev) =>
      prev.map((open, i) => (i === index ? false : open))
    );
    validateField(index);
  };

  const addContact = () => {
    setContacts((prev) => [
      ...prev,
      { contact_id: "", relationship: "", bill_recipient: false },
    ]);
    setSelectedContacts((prev) => [...prev, null]);
    setDropdownOpen((prev) => [...prev, false]);
    setSearchQueries((prev) => [...prev, ""]);
    setErrors((prev) => [...prev, { contact: "" }]);
  };

  const removeContact = (index) => {
    setContacts((prev) => prev.filter((_, i) => i !== index));
    setSelectedContacts((prev) => prev.filter((_, i) => i !== index));
    setDropdownOpen((prev) => prev.filter((_, i) => i !== index));
    setSearchQueries((prev) => prev.filter((_, i) => i !== index));
    setErrors((prev) => prev.filter((_, i) => i !== index));
  };

  const handleNewContact = (index) => {
    setNewContactIndex(index);
    setDropdownOpen((prev) =>
      prev.map((open, i) => (i === index ? false : open))
    );
    onOpenNewContact();
  };

  const handleContactAdded = async (newContact) => {
    const contact = {
      id: newContact.id,
      name: `${newContact.first_name || ""} ${
        newContact.last_name || ""
      }`.trim(),
      get_role_display: newContact.get_role_display || "Person",
      email: newContact.email || "",
      phone_number: newContact.phone_number || "",
      is_primary_contact: false,
      is_related_contact: false,
      color: getRandomColor(),
    };
    setContactOptions((prev) => [...prev, contact]);
    await fetchContacts("", newContactIndex);
    setNewContactIndex(null);
  };

  const validateField = (index) => {
    setErrors((prev) =>
      prev.map((error, i) =>
        i === index
          ? { contact: contacts[i].contact_id ? "" : "Contact is required" }
          : error
      )
    );
  };

  const validateForm = () => {
    setErrors(
      contacts.map((contact) => ({
        contact: contact.contact_id ? "" : "Contact is required",
      }))
    );
    return errors.every((error) => error.contact === "");
  };

  const saveAndNext = async () => {
    if (!validateForm()) {
      Swal.fire({
        text: "Please select a contact for each entry.",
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
      const payload = {
        matter_id: matterId,
        contacts: contacts.map((contact) => ({
          contact: contact.contact_id,
          relationship: contact.relationship,
          bill_recipient: contact.bill_recipient,
        })),
      };

      const response = await api.post(
        "/api/firm_side/matter/creation/set-related-contact/",
        payload
      );

      if (response.data.status) {
        Swal.fire({
          text: "Related contacts saved successfully!",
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

  useEffect(() => {
    const initialize = async () => {
      await fetchContacts();
      if (matterId) {
        await fetchRelatedContacts();
      } else {
        addContact();
      }
    };
    initialize();
  }, [matterId]);

  return (
    <div>
      <LoadingSpinner isLoading={loading} />
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-zinc-800">Related Contacts</h2>
        <div className="flex justify-between items-center gap-3">
          <button
            type="button"
            onClick={addContact}
            className="flex items-center gap-2 px-4 py-2 rounded text-[#2e2b2e] hover:bg-gray-100"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-plus"
            >
              <path d="M5 12h14"></path>
              <path d="M12 5v14"></path>
            </svg>
            Add Another Contact
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5">
        <p className="text-sm text-[#1C5DBD] font-normal border border-[#8EC5FF] rounded-lg bg-[#EFF6FF] py-3 px-4">
          Select related contacts for this matter.
        </p>
        {contacts.map((contact, index) => (
          <div key={index} className="grid grid-cols-1 gap-4 bg-[#F9FAFB] p-8">
            <button
              type="button"
              onClick={() => removeContact(index)}
              className="ml-auto flex items-center justify-center text-red-600 hover:bg-red-200"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-x"
              >
                <path d="M18 6 6 18"></path>
                <path d="M6 6 12 12"></path>
              </svg>
            </button>
            <div className="relative">
              <label className="mb-1 block text-sm text-zinc-600">
                Contact *
              </label>
              <div
                onClick={() => toggleDropdown(index)}
                className={`flex items-center justify-between h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-800 cursor-pointer ${
                  errors[index]?.contact ? "border-red-500" : ""
                }`}
              >
                <span>{selectedContacts[index]?.name || "Select contact"}</span>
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
              {errors[index]?.contact && (
                <span className="text-red-500 text-xs mt-1">
                  {errors[index].contact}
                </span>
              )}
              {dropdownOpen[index] && (
                <div className="absolute z-10 mt-1 w-full rounded-md border border-zinc-200 bg-white shadow-lg">
                  <div className="p-2 border-b border-zinc-200">
                    <input
                      type="text"
                      value={searchQueries[index]}
                      onChange={(e) =>
                        setSearchQueries((prev) =>
                          prev.map((q, i) => (i === index ? e.target.value : q))
                        )
                      }
                      placeholder="Search contacts..."
                      className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm outline-none focus:border-zinc-400"
                      onInput={() => searchContacts(index)}
                    />
                  </div>
                  <ul className="max-h-56 overflow-y-auto">
                    {filteredContacts[index]?.length > 0 ? (
                      filteredContacts[index].map((contact) => (
                        <li
                          key={contact.id}
                          onClick={() => selectContact(contact, index)}
                          className={`flex items-center gap-3 p-2 text-sm text-zinc-800 ${
                            contact.is_primary_contact
                              ? "bg-gray-100 opacity-50 cursor-not-allowed"
                              : "cursor-pointer hover:bg-zinc-100"
                          }`}
                        >
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-full text-white font-medium ${contact.color}`}
                          >
                            {contact.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-zinc-800">
                              {contact.name}
                              <span className="text-zinc-500 text-xs">
                                ({contact.get_role_display})
                              </span>
                            </div>
                            <div className="text-xs text-zinc-500">
                              {contact.email}
                            </div>
                          </div>
                        </li>
                      ))
                    ) : (
                      <li className="p-3 text-sm text-center text-zinc-500">
                        No result found
                      </li>
                    )}
                    <div className="border-t border-gray-200 my-1"></div>
                    <div
                      className="flex items-center justify-center border-t border-zinc-200 p-2 text-sm text-zinc-700 cursor-pointer hover:bg-zinc-100"
                      onClick={() => handleNewContact(index)}
                    >
                      + New Contact
                    </div>
                  </ul>
                </div>
              )}
            </div>
            <div>
              <label className="mb-1 block text-sm text-zinc-600">
                Relationship
              </label>
              <input
                type="text"
                value={contact.relationship}
                onChange={(e) =>
                  setContacts((prev) =>
                    prev.map((c, i) =>
                      i === index ? { ...c, relationship: e.target.value } : c
                    )
                  )
                }
                placeholder="Enter relationship"
                className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm placeholder-zinc-400 outline-none focus:border-zinc-400"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={contact.bill_recipient}
                onChange={(e) =>
                  setContacts((prev) =>
                    prev.map((c, i) =>
                      i === index
                        ? { ...c, bill_recipient: e.target.checked }
                        : c
                    )
                  )
                }
                className="h-4 w-4 text-zinc-600"
              />
              <label className="text-sm text-zinc-600">Bill Recipient</label>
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

export default RelatedContacts;
