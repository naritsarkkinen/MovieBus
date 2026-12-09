import React from "react";
import { createRoot } from "react-dom/client";
import AdminDashboard from "./pages/AdminDashboard.jsx";

import { readSession } from './hooks/useProfileEditor';

createRoot(document.getElementById("root")).render(
  <AdminDashboard token={readSession()?.token} />
);