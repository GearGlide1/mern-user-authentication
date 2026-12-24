import { Navigate } from "react-router-dom";

import { getToken } from "../api";

// Keeps the dashboard behind a token. If there is no token we go to the login page.
export default function ProtectedRoute({ children }) {
  if (!getToken()) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
