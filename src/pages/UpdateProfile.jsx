import React, { useState, useEffect } from "react";
import api from "../services/auth"; 
import Swal from "sweetalert2";

const UpdateProfile = () => {
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    getProfile();
  }, []);

  const getProfile = async () => {
    try {
      const res = await api.get("/api/auth/session/get_profile/");
      if (res.data.status) {
        const data = res.data.data;
        setFirstName(data.first_name || "");
        setMiddleName(data.middle_name || "");
        setLastName(data.last_name || "");
        setMobileNumber(data.mobile_number || "");
        setProfileImage(data.profile_image || null);
      } else {
        Swal.fire({
          icon: "error",
          title: "Failed to load profile",
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error loading profile",
        text: error.response?.data?.message || "Something went wrong!",
      });
    }
  };

  const filterMobile = (e) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    setMobileNumber(value);
  };

  const onFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setProfileImage(URL.createObjectURL(file));
    }
  };

  const updateProfile = async (e) => {
    e.preventDefault();

    if (!/^\d{10}$/.test(mobileNumber)) {
      Swal.fire({
        icon: "error",
        title: "Invalid Mobile Number",
        text: "Please enter a valid 10-digit mobile number.",
      });
      return;
    }

    const formData = new FormData();
    formData.append("first_name", firstName);
    formData.append("middle_name", middleName);
    formData.append("last_name", lastName);
    formData.append("mobile_number", mobileNumber);

    if (selectedFile) {
      formData.append("profile_image", selectedFile);
    }

    try {
      const res = await api.patch(
        "/api/auth/session/update_profile/",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      if (res.data.status) {
        Swal.fire({
          icon: "success",
          title: "Profile Updated Successfully!",
        });
        await getProfile();
        const { useAuthStore } = await import("../stores/auth");
        const authStore = useAuthStore();
        await authStore.getProfile();
      } else {
        Swal.fire({
          icon: "error",
          title: res.data.message || "Failed to update profile",
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error updating profile",
        text: error.response?.data?.message || "Something went wrong!",
      });
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Update Profile</h1>
      <p className="border-b pt-2"></p>

      <div className="mt-6 flex flex-col items-center">
        {profileImage && (
          <img
            src={profileImage}
            alt="Profile Image"
            className="w-24 h-24 rounded-full object-cover border-2 border-gray-300"
          />
        )}
        <label
          htmlFor="imageUpload"
          className="mt-3 text-sm text-blue-600 cursor-pointer hover:underline"
        >
          Change Profile Image
        </label>
        <input
          id="imageUpload"
          type="file"
          className="hidden"
          accept="image/*"
          onChange={onFileChange}
        />
      </div>

      <form onSubmit={updateProfile} className="space-y-4 mt-8">
        <div>
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="First Name"
            required
          />
        </div>

        <div>
          <input
            type="text"
            value={middleName}
            onChange={(e) => setMiddleName(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Middle Name"
          />
        </div>

        <div>
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Last Name"
            required
          />
        </div>

        <div>
          <input
            type="text"
            value={mobileNumber}
            onChange={filterMobile}
            maxLength="10"
            inputMode="numeric"
            pattern="[0-9]*"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Mobile Number (10 digits)"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full border py-2 rounded-md transition"
        >
          Update Profile
        </button>
      </form>
    </div>
  );
};

export default UpdateProfile;
