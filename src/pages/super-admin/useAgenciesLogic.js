import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "../../services/auth";

export default function useAgenciesLogic() {
  const [agencies, setAgencies] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchAgencies = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(
        "/api/admin_side/firm_manage/get_all_firms/?page=1&page_size=10"
      );
      if (data?.status && Array.isArray(data.data)) {
        setAgencies(data.data);
      } else {
        setAgencies([]);
      }
    } catch (err) {
      Swal.fire("Error", "Failed to load agencies.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgencies();
  }, []);

  const filtered = agencies.filter((a) =>
    `${a.first_name} ${a.last_name} ${a.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return {
    agencies,
    filtered,
    search,
    setSearch,
    loading,
  };
}
