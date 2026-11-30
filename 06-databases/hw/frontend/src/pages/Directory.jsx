import { useEffect, useState } from "react";
import { supabase } from "../supabase";

export default function Directory({ session }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      // 1. Hallway list: everyone's public info
      const pub = await supabase
        .from("member_directory")
        .select("id, full_name, major, tamid_class")
        .order("id");

      // 2. Office file: RLS decides which rows come back
      const priv = await supabase.from("members").select("id, email, hometown");

      if (pub.error || priv.error) {
        setError((pub.error || priv.error).message);
        return;
      }

      // 3. Merge: look up each person's private row by id (if we got one)
      const privateById = new Map(priv.data.map((r) => [r.id, r]));
      setRows(
        pub.data.map((person) => ({
          ...person,
          details: privateById.get(person.id), // undefined if RLS hid it
        }))
      );
    }
    load();
  }, []);

  return (
    <div className="page">
      <header className="topbar">
        <span className="muted">Signed in as {session.user.email}</span>
        <button onClick={() => supabase.auth.signOut()}>Sign out</button>
      </header>

      <h1>Member Directory</h1>
      {error && <p className="error">{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Hometown</th>
            <th>Major</th>
            <th>TAMID Class</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.full_name}</td>
              <td>{r.details ? r.details.email : <span className="muted">🔒 Private</span>}</td>
              <td>{r.details ? r.details.hometown : <span className="muted">🔒 Private</span>}</td>
              <td>{r.major}</td>
              <td>{r.tamid_class}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}