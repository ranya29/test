import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import AdminDashboard from "./pages/admin/AdminDashboard";
import UsersList from "./pages/admin/UsersList";
import AddUser from "./pages/admin/AddUser";
import EditUser from "./pages/admin/EditUser";
import Settings from "./pages/admin/Settings";
import SupervisorDashboard from "./pages/SupervisorDashboard";
import SupervisorHome from "./pages/SupervisorHome";
import SupervisorProfile from "./pages/SupervisorProfile";
import SupervisorChatbot from "./pages/SupervisorChatbot";
import { SessionTimeout } from "./components/auth/SessionTimeout";

// Simple Protected Route Component
const ProtectedRoute = ({ children, allowedRole }) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) return <Navigate to="/" />;
  
  // Admin can access everything
  if (role === "admin") return children;
  
  if (allowedRole && role !== allowedRole) return <Navigate to="/" />;

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <SessionTimeout>
        <Routes>
        <Route path="/" element={<Login />} />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRole="admin">
              <UsersList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users/add"
          element={
            <ProtectedRoute allowedRole="admin">
              <AddUser />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users/edit/:id"
          element={
            <ProtectedRoute allowedRole="admin">
              <EditUser />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute allowedRole="admin">
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* Supervisor Routes */}
        <Route
          path="/superviseur"
          element={
            <ProtectedRoute allowedRole="superviseur">
              <SupervisorHome />
            </ProtectedRoute>
          }
        />
        <Route
          path="/superviseur/dashboard"
          element={
            <ProtectedRoute allowedRole="superviseur">
              <SupervisorDashboard />
            </ProtectedRoute>
          }
        />
         <Route
          path="/superviseur/profil"
          element={
            <ProtectedRoute allowedRole="superviseur">
              <SupervisorProfile />
            </ProtectedRoute>
          }
        />

         <Route
          path="/superviseur/chatbot"
          element={
            <ProtectedRoute allowedRole="superviseur">
              <SupervisorChatbot />
            </ProtectedRoute>
          }
        /> 

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      </SessionTimeout>
    </BrowserRouter>
  );
}

export default App;