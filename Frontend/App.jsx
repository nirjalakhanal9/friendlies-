
import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";

import Home from "./src/pages/Home.jsx";
import Layout from "./src/components/layout/Layout.jsx";
import NotFound from "./src/pages/NotFound.jsx";
import Login from "./src/pages/Login.jsx";
import Register from "./src/pages/Register.jsx";
import Terms from "./src/pages/Terms.jsx";
import PostProject from "./src/pages/PostProject.jsx";
import Dashboard from "./src/pages/Dashboard.jsx";

import { api } from "./src/api/Client.js";
import GuestRoute from "./src/Routes/GuestRoute.jsx";
import ProtectedRoute from "./src/Routes/ProtectedRoute.jsx";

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
