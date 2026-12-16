
import Home from "./src/pages/Home";
import Layout from "./src/components/layout/Layout";
import { Routes, Route } from "react-router-dom";
import NotFound from "./src/pages/NotFound";
import Login from "./src/pages/Login";
import Register from "./src/pages/Register";
import Terms from "./src/pages/Terms";
import PostProject from "./src/pages/PostProject";
import { api } from "./src/api/Client";
import { useEffect } from "react";
import Dashboard from "./src/pages/Dashboard";
import GuestRoute from "./src/Routes/GuestRoute";
import ProtectedRoute from "./src/Routes/ProtectedRoute";

export default function App() {
  useEffect(() => {
    api("/health").then(console.log).catch(console.error);
  }, []);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/terms" element={<Terms />} />
      </Route>

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/projects/new" element={<PostProject />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
