import React, { useState, useEffect } from "react";
import api from "../../services/auth.js";

const Dashboard = () => {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchDashboardStats = async () => {
    try {
      const res = await api.get("/api/firm_side/analytics/dashboard_stats/");
      if (res.data) {
        setStats(res.data.data);
      } else {
        console.error("Error fetching stats:", res.data);
      }
    } catch (err) {
      console.error("API error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Firm Dashboard</h1>
      {loading ? (
        <div className="text-gray-500">Loading stats...</div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white p-6 shadow rounded-lg">
            <p className="text-sm text-gray-500">Total Lawyer Count</p>
            <h2 className="text-2xl font-bold">{stats.total_lawyer_count}</h2>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
