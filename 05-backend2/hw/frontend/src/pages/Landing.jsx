import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL, getToken, clearToken } from "../api.js";

export default function Landing() {
  const [message, setMessage] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${getToken() ?? ""}` },
        });
        if (res.status === 401) {
          clearToken();
          navigate("/login", { replace: true });
          return;
        }
        const data = await res.json();
        setMessage(data.message);
      } catch {
        navigate("/login", { replace: true });
      }
    }
    checkAuth();
  }, [navigate]);

  function logout() {
    clearToken();
    navigate("/login");
  }

  if (!message) return <div className="page"><p>Loading...</p></div>;

  return (
    <div className="page">
      <div className="card">
        <h1>{message}</h1>
        <img
          src="https://images.unsplash.com/photo-1546519638-68e109498ffc?w=600"
          alt="Basketball court"
        />
        <button onClick={logout}>Log out</button>
      </div>
    </div>
  );
}
