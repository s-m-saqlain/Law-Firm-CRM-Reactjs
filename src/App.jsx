// import { Routes, Route, Navigate } from "react-router-dom";
// import { useEffect } from "react";
// import { useAuthStore } from "./stores/auth";

// import Login from "./pages/Login.jsx";

// import DashboardLayout from "./components/layout/DashboardLayout.jsx";

// // Super Admin

// import SuperAdminDashboard from "./pages/super-admin/dashboard.jsx";
// import SuperAdminAgencies from "./pages/super-admin/Agencies.jsx";
// import SuperAdminPackages from "./pages/super-admin/Packages.jsx";

// // Firm

// import FirmDashboard from "./pages/firm/Dashboard.jsx";

// // Lawyer

// import LawyerDashboard from "./pages/lawyer/dashboard.jsx";

// function RequireAuth({ children, role }) {
//   const { isAuthenticated, userRole, authLoading } = useAuthStore();

//   if (authLoading) {
//     return (
//       <div className="flex h-screen items-center justify-center">
//         <p className="text-gray-600">Checking authentication...</p>
//       </div>
//     );
//   }

//   if (!isAuthenticated) return <Navigate to="/login" replace />;
//   if (role && userRole !== role) return <Navigate to="/login" replace />;
//   return children;
// }

// export default function App() {
//   const { initializeAuth } = useAuthStore();

//   useEffect(() => {
//     initializeAuth();
//   }, [initializeAuth]);

//   return (
//     <Routes>
//       <Route path="/" element={<Navigate to="/login" replace />} />
//       <Route path="/login" element={<Login />} />

//       {/* Super Admin */}
//       <Route
//         path="/super-admin"
//         element={
//           <RequireAuth role="Super Admin">
//             <DashboardLayout />
//           </RequireAuth>
//         }
//       >
//         <Route index element={<Navigate to="dashboard" replace />} />
//         <Route path="dashboard" element={<SuperAdminDashboard />} />
//         <Route path="firm" element={<SuperAdminAgencies />} />
//         <Route path="packages" element={<SuperAdminPackages />} />
//       </Route>

//       {/* Law Firm */}
//       <Route
//         path="/firm"
//         element={
//           <RequireAuth role="Law Firm">
//             <DashboardLayout />
//           </RequireAuth>
//         }
//       >
//         <Route index element={<Navigate to="dashboard" replace />} />
//         <Route path="dashboard" element={<FirmDashboard />} />
//       </Route>

//       {/* Lawyer */}
//       <Route
//         path="/lawyer"
//         element={
//           <RequireAuth role="Lawyer">
//             <DashboardLayout />
//           </RequireAuth>
//         }
//       >
//         <Route index element={<Navigate to="dashboard" replace />} />
//         <Route path="dashboard" element={<LawyerDashboard />} />
//       </Route>
//     </Routes>
//   );
// }

import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { useAuthStore } from "./stores/auth";

import Login from "./pages/Login.jsx";
import DashboardLayout from "./components/layout/DashboardLayout.jsx";
import SuperAdminDashboard from "./pages/super-admin/dashboard.jsx";
import SuperAdminAgencies from "./pages/super-admin/Agencies.jsx";
import SuperAdminPackages from "./pages/super-admin/Packages.jsx";
import FirmDashboard from "./pages/firm/Dashboard.jsx";
import FirmLawyer from "./pages/firm/FirmLawyer.jsx";
import FirmMatters from "./pages/firm/FirmMatters.jsx";
import FirmTasks from "./pages/firm/FirmTasks.jsx";
import AddMatter from "./pages/firm/AddMatter.jsx";
import FirmAccount from "./pages/firm/FirmAccount.jsx";
import FirmBills from "./pages/firm/FirmBills.jsx";
import FirmClients from "./pages/firm/FirmClients.jsx";
import FirmSubscription from "./pages/firm/FirmSubscription.jsx";
import LawyerDashboard from "./pages/lawyer/dashboard.jsx";

import UpdateProfile from "./pages/UpdateProfile.jsx";

function RequireAuth({ children, role }) {
  const { isAuthenticated, userRole, authLoading } = useAuthStore();

  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-gray-600">Checking authentication...</p>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role && userRole !== role) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { initializeAuth } = useAuthStore();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/super-admin"
        element={
          <RequireAuth role="Super Admin">
            <DashboardLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<SuperAdminDashboard />} />
        <Route path="firm" element={<SuperAdminAgencies />} />
        <Route path="packages" element={<SuperAdminPackages />} />
        {/* <Route path="change-password" element={<ChangePassword />} /> */}
        <Route path="update-profile" element={<UpdateProfile />} />
      </Route>
      <Route
        path="/firm"
        element={
          <RequireAuth role="Law Firm">
            <DashboardLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<FirmDashboard />} />
        <Route path="subscription" element={<FirmSubscription />} />
        <Route path="lawyer" element={<FirmLawyer />} />
        <Route path="account" element={<FirmAccount />} />
        <Route path="matters" element={<FirmMatters />} />
        <Route path="tasks" element={<FirmTasks />} />
        <Route path="bills" element={<FirmBills />} />
        <Route path="clients" element={<FirmClients />} />
        <Route path="add-matter" element={<AddMatter />} />
        {/* <Route path="change-password" element={<ChangePassword />} /> */}
        <Route path="update-profile" element={<UpdateProfile />} />
      </Route>
      <Route
        path="/lawyer"
        element={
          <RequireAuth role="Lawyer">
            <DashboardLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<LawyerDashboard />} />
        {/* <Route path="change-password" element={<ChangePassword />} /> */}
        <Route path="update-profile" element={<UpdateProfile />} />
      </Route>
    </Routes>
  );
}
