import { useEffect, useState } from "react";
import api from "../../services/auth";

export default function useDashboardLogic() {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(
          "/api/admin_side/analytics/dashboard_stats/"
        );
        if (data?.data) setStats(data.data);
      } catch (e) {
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return { stats, loading };
}
