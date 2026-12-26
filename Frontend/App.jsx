import { Routes, Route } from "react-router-dom";
import Home from "./src/pages/Home.jsx";
import Layout from "./src/components/layout/Layout.jsx";
import NotFound from "./src/pages/NotFound.jsx";
import Login from "./src/pages/Login.jsx";
import Register from "./src/pages/Register.jsx";
import Terms from "./src/pages/Terms.jsx";
import PostProject from "./src/pages/PostProject.jsx";
import Dashboard from "./src/pages/Dashboard.jsx";
import AdminLogin from "./src/pages/AdminLogin.jsx";
import AdminDashboard from "./src/pages/AdminDashboard.jsx";
import GuestRoute from "./src/Routes/GuestRoute.jsx";
import ProtectedRoute from "./src/Routes/ProtectedRoute.jsx";
import AdminRoute from "./src/Routes/AdminRoute.jsx";
import Profile from "./src/pages/Profile.jsx";
export default function App() {
  return <Routes>
    <Route element={<Layout />}><Route path="/" element={<Home />} /><Route path="/terms" element={<Terms />} /></Route>
    <Route element={<GuestRoute />}><Route path="/login" element={<Login />} /><Route path="/register" element={<Register />} /></Route>
    <Route path="/admin/login" element={<AdminLogin />} />
    <Route element={<ProtectedRoute />}><Route path="/dashboard" element={<Dashboard />} /><Route path="/profile" element={<Profile />} /><Route path="/projects/new" element={<PostProject />} /></Route>
    <Route element={<AdminRoute />}><Route path="/admin/dashboard" element={<AdminDashboard />} /><Route path="/admin/profile" element={<Profile />} /><Route path="/admin/projects/edit/:id" element={<PostProject />} /></Route>
    <Route path="*" element={<NotFound />} />
  </Routes>;
}
