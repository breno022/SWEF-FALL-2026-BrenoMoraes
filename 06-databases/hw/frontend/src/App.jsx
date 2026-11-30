import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { supabase } from "./supabase";
import Login from "./pages/Login";
import Directory from "./pages/Directory";

export default function App() {
  const [session, setSession] = useState(undefined); // undefined = still checking

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <p>Loading…</p>;

  return (
    <Routes>
      <Route path="/login" element={session ? <Navigate to="/directory" /> : <Login />} />
      <Route path="/directory" element={session ? <Directory session={session} /> : <Navigate to="/login" />} />
      <Route path="*" element={<Navigate to={session ? "/directory" : "/login"} />} />
    </Routes>
  );
}