import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "../../services/auth";

export default function usePackagesLogic() {
  const [packages, setPackages] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchPackages = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(
        "/api/admin_side/package_manage/get_packages/"
      );
      if (data?.status && Array.isArray(data.data)) setPackages(data.data);
      else setPackages([]);
    } catch (e) {
      Swal.fire("Error", "Failed to load packages.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const filtered = packages.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const toggleStatus = async (pkg) => {
    const newStatus = pkg.status === "Active" ? 0 : 1;
    try {
      const { data } = await api.patch(
        "/api/admin_side/package_manage/toggle_status/",
        {
          id: pkg.id,
          status: newStatus,
        }
      );

      if (data?.status) {
        Swal.fire({
          icon: "success",
          title: "Success",
          text: `Package ${
            newStatus ? "activated" : "deactivated"
          } successfully!`,
          timer: 1500,
          showConfirmButton: false,
        });
        await fetchPackages();
      } else {
        Swal.fire("Error", "Failed to update package status.", "error");
      }
    } catch (e) {
      Swal.fire("Error", "An error occurred while updating status.", "error");
    }
  };

  return {
    packages,
    filtered,
    search,
    setSearch,
    loading,
    toggleStatus,
  };
}
