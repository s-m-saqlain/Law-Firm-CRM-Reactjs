import { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  File,
  ClipboardList,
  FileSignature,
} from "lucide-react";
import { useAuthStore } from "../../stores/auth";

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, userRole, logout, getProfile } = useAuthStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const basePath = `/${location.pathname.split("/")[1]}`;

  const navItems = {
    "Super Admin": [
      { name: "Dashboard", to: "dashboard", icon: LayoutDashboard },
      { name: "Firm", to: "firm", icon: FileText },
      { name: "Analytics", to: "analytics", icon: ClipboardList },
      { name: "Packages", to: "packages", icon: FileSignature },
      { name: "Settings", to: "settings", icon: File },
    ],
    "Law Firm": [
      { name: "Dashboard", to: "dashboard", icon: LayoutDashboard },
      { name: "Subscription", to: "subscription", icon: FileText },
      { name: "Lawyer", to: "lawyer", icon: File },
      { name: "Account", to: "account", icon: ClipboardList },
      { name: "Matters", to: "matters", icon: FileSignature },
      { name: "Tasks", to: "tasks", icon: File },
      { name: "Bills", to: "bills", icon: ClipboardList },
      { name: "Clients", to: "clients", icon: FileSignature },
    ],
    Lawyer: [
      { name: "Dashboard", to: "dashboard", icon: LayoutDashboard },
      { name: "Matters", to: "matters", icon: FileText },
      { name: "Documents", to: "documents", icon: File },
      { name: "Tasks", to: "tasks", icon: ClipboardList },
      { name: "Cover Letter", to: "cover-letter", icon: FileSignature },
    ],
  };

  const activeNav = navItems[userRole] || [];
  const isActive = (path) => location.pathname === path;

  // const goToChangePassword = () => {
  //   setDropdownOpen(false);
  //   const paths = {
  //     "Super Admin": "/super-admin/change-password",
  //     "Law Firm": "/firm/change-password",
  //     Lawyer: "/lawyer/change-password",
  //   };
  //   navigate(paths[userRole] || "/login");
  // };

  // const goToUpdateProfile = () => {
  //   setDropdownOpen(false);
  //   const paths = {
  //     "Super Admin": "/super-admin/update-profile",
  //     "Law Firm": "/firm/update-profile",
  //     Lawyer: "/lawyer/update-profile",
  //   };
  //   navigate(paths[userRole] || "/login");
  // };

  //   useEffect(() => {
  //     getProfile();
  //   }, [getProfile]);

  return (
    <div className="flex h-screen bg-white">
      <aside className="w-64 bg-gray-900 text-white flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 p-4 border-b border-gray-700">
            <div className="bg-blue-600 w-8 h-8 flex items-center justify-center rounded-md">
              <span className="font-bold">F</span>
            </div>
            <div>
              <h2 className="font-semibold text-sm">Firm Inc</h2>
              <p className="text-xs text-gray-400">Enterprise</p>
            </div>
          </div>

          <nav className="p-4 space-y-3 text-sm">
            {activeNav.map((item) => (
              <Link
                key={item.name}
                to={`${basePath}/${item.to}`}
                className={`flex items-center gap-2 px-3 py-2 rounded-md hover:bg-gray-800 transition ${
                  isActive(`${basePath}/${item.to}`) ? "bg-gray-800" : ""
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="border-t border-gray-700 p-4 relative">
          <div
            className="flex items-center justify-between cursor-pointer"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <div className="flex items-center gap-2">
              {user?.profile_image ? (
                <img
                  src={user.profile_image}
                  alt="Profile"
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center text-xs">
                  CN
                </div>
              )}
              <div>
                <p className="text-xs font-medium truncate w-28">
                  {user?.first_name} {user?.middle_name} {user?.last_name}
                </p>
                <p className="text-[11px] text-gray-400 truncate w-28">
                  {user?.email}
                </p>
              </div>
            </div>
            <span
              className={`transition-transform ${
                dropdownOpen ? "rotate-180" : ""
              }`}
            >
              Down Arrow
            </span>
          </div>

          {dropdownOpen && (
            <div className="absolute bottom-16 left-0 w-full bg-gray-800 border border-gray-700 rounded-md shadow-lg z-10">
              <button
                onClick={goToUpdateProfile}
                className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-700"
              >
                Update Profile
              </button>
              <button
                onClick={goToChangePassword}
                className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-700"
              >
                Change Password
              </button>
              <button
                onClick={() => {
                  setDropdownOpen(false);
                  logout();
                  navigate("/login");
                }}
                className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="h-14 bg-gray-900 text-white flex items-center justify-between px-4 border-b border-gray-700">
          <input
            type="text"
            placeholder="Search..."
            className="bg-gray-800 rounded-md px-3 py-1 text-sm focus:outline-none"
          />
          <button className="p-2 bg-gray-800 rounded-md hover:bg-gray-700">
            Sun
          </button>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
