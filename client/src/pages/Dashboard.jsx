import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { clearToken, request } from "../api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const data = await request("/auth/me");

        if (active) {
          setUser(data.user);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }

        // Expired or invalid token: drop it and send the user back to the login page.
        if (err.status === 401) {
          clearToken();
          navigate("/login", { replace: true });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, [navigate]);

  function handleLogout() {
    clearToken();
    navigate("/login", { replace: true });
  }

  return (
    <div className="page">
      <div className="card">
        <div className="card-header">
          <h1>Dashboard</h1>
          <button type="button" className="secondary" onClick={handleLogout}>
            Log out
          </button>
        </div>

        {loading && <p className="muted">Loading your details...</p>}

        {!loading && error && <p className="error">{error}</p>}

        {user && (
          <dl className="details">
            <dt>Name</dt>
            <dd>{user.name}</dd>

            <dt>Email</dt>
            <dd>{user.email}</dd>

            <dt>Member since</dt>
            <dd>{new Date(user.createdAt).toLocaleDateString()}</dd>
          </dl>
        )}
      </div>
    </div>
  );
}
