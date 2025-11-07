import useDashboardLogic from "./useDashboardLogic.js";

export default function SuperAdminDashboard() {
  const { stats, loading } = useDashboardLogic();

  if (loading) return <div className="text-gray-500 p-6">Loading stats...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Super Admin Dashboard</h1>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white p-6 shadow rounded-lg">
          <p className="text-sm text-gray-500">Total Agencies</p>
          <h2 className="text-2xl font-bold">{stats.total_users_count ?? 0}</h2>
        </div>
        <div className="bg-white p-6 shadow rounded-lg">
          <p className="text-sm text-gray-500">Agents</p>
          <h2 className="text-2xl font-bold">
            {stats.total_firm_users_count ?? 0}
          </h2>
        </div>
        <div className="bg-white p-6 shadow rounded-lg">
          <p className="text-sm text-gray-500">Lawyers</p>
          <h2 className="text-2xl font-bold">
            {stats.total_lawyer_users_count ?? 0}
          </h2>
        </div>
        <div className="bg-white p-6 shadow rounded-lg">
          <p className="text-sm text-gray-500">Clients</p>
          <h2 className="text-2xl font-bold">
            {stats.total_client_users_count ?? 0}
          </h2>
        </div>
      </div>
    </div>
  );
}
