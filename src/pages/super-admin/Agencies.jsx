import useAgenciesLogic from "./useAgenciesLogic.js";

export default function Agencies() {
  const { agencies, filtered, search, setSearch, loading } = useAgenciesLogic();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Agencies</h1>

      <div className="flex justify-between items-center mb-3">
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-md px-3 py-2 w-64 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        <div className="flex items-center space-x-2">
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md">
            + Add Agency
          </button>
          <button className="border border-gray-300 rounded-md px-3 py-2 hover:bg-gray-100">
            Columns
          </button>
          <button className="border border-gray-300 rounded-md px-3 py-2 hover:bg-gray-100">
            Rows Per Page
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 text-sm text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 border text-center">#</th>
              <th className="px-4 py-2 border text-center">First Name</th>
              <th className="px-4 py-2 border text-center">Last Name</th>
              <th className="px-4 py-2 border text-center">Email</th>
              <th className="px-4 py-2 border text-center">Firm Name</th>
              <th className="px-4 py-2 border text-center">Website</th>
              <th className="px-4 py-2 border text-center">Established</th>
              <th className="px-4 py-2 border text-center">Active</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="text-center py-6">
                  <div className="flex justify-center items-center space-x-2">
                    <svg
                      className="animate-spin h-5 w-5 text-blue-600"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8H4z"
                      />
                    </svg>
                    <span>Loading agencies...</span>
                  </div>
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center text-gray-500 py-4">
                  No agencies found.
                </td>
              </tr>
            ) : (
              filtered.map((agency, idx) => (
                <tr key={agency.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 border text-center">{idx + 1}</td>
                  <td className="px-4 py-2 border font-medium text-center">
                    {agency.first_name}
                  </td>
                  <td className="px-4 py-2 border text-center">
                    {agency.last_name || "N/A"}
                  </td>
                  <td className="px-4 py-2 border text-center">
                    {agency.email}
                  </td>
                  <td className="px-4 py-2 border text-center">
                    {agency.firm_name || "N/A"}
                  </td>
                  <td className="px-4 py-2 border text-center">
                    {agency.website || "N/A"}
                  </td>
                  <td className="px-4 py-2 border text-center">
                    {agency.established_date || "N/A"}
                  </td>
                  <td className="px-4 py-2 border text-center font-semibold">
                    <span
                      className={
                        agency.is_active ? "text-green-600" : "text-red-600"
                      }
                    >
                      {agency.is_active ? "Yes" : "No"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center text-sm text-gray-500 mt-3">
        <p>0 of {agencies.length} row(s) selected.</p>
        <div>
          <button
            className="border rounded-md px-3 py-1 mr-2 hover:bg-gray-100"
            disabled
          >
            Previous
          </button>
          <button
            className="border rounded-md px-3 py-1 hover:bg-gray-100"
            disabled
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
