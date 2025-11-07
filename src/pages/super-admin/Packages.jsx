import usePackagesLogic from "./usePackagesLogic.js";

export default function Packages() {
  const { packages, filtered, search, setSearch, loading, toggleStatus } =
    usePackagesLogic();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Packages</h1>

      <div className="flex justify-between items-center mb-3">
        <input
          type="text"
          placeholder="Filter tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-md px-3 py-2 w-64 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        <div>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md mr-2">
            + Add Package
          </button>
          <button className="border border-gray-300 rounded-md px-3 py-2 hover:bg-gray-100">
            Columns
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 text-sm text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 border text-center">#</th>
              <th className="px-4 py-2 border text-center">Package Name</th>
              <th className="px-4 py-2 border text-center">Duration</th>
              <th className="px-4 py-2 border text-center">Price</th>
              <th className="px-4 py-2 border text-center">No. of Agents</th>
              <th className="px-4 py-2 border text-center">Cases per Agent</th>
              <th className="px-4 py-2 border text-center">
                Active/Deactivate
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="text-center py-6">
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
                    <span>Loading packages...</span>
                  </div>
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center text-gray-500 py-4">
                  No packages found.
                </td>
              </tr>
            ) : (
              filtered.map((pkg, idx) => (
                <tr key={pkg.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 border text-center">{idx + 1}</td>
                  <td className="px-4 py-2 border font-medium text-center">
                    {pkg.name}
                  </td>
                  <td className="px-4 py-2 border text-center">
                    {pkg.duration_value} {pkg.duration_unit}
                  </td>
                  <td className="px-4 py-2 border text-center">${pkg.price}</td>
                  <td className="px-4 py-2 border text-center">
                    {pkg.no_of_lawyers}
                  </td>
                  <td className="px-4 py-2 border text-center">
                    {pkg.no_of_case_per_lawyer}
                  </td>
                  <td className="px-4 py-2 border text-center">
                    <div
                      onClick={() => toggleStatus(pkg)}
                      className={`relative w-12 h-6 rounded-full cursor-pointer transition-colors duration-300 ${
                        pkg.status === "Active" ? "bg-green-500" : "bg-gray-300"
                      }`}
                    >
                      <div
                        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${
                          pkg.status === "Active"
                            ? "translate-x-6"
                            : "translate-x-0"
                        }`}
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center text-sm text-gray-500 mt-3">
        <p>0 of {packages.length} row(s) selected.</p>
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
