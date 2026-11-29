import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { apiFetch } from "../api.js";
import UserListItem from "../components/UserListItem.jsx";
import styles from "./UserList.module.css";

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q") ?? "";

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");

    const path = q ? `/users?search=${encodeURIComponent(q)}` : "/users";

    apiFetch(path)
      .then((data) => {
        if (!ignore) setUsers(data.users);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [q]);

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>{q ? `Results for “${q}”` : "All users"}</h1>

      {error && <p className="form-error">{error}</p>}
      {loading && <p className="note">Searching…</p>}
      {!loading && users.length === 0 && <p className="note">No users found.</p>}

      {!loading && users.length > 0 && (
        <ul className={styles.results}>
          {users.map((u) => (
            <UserListItem key={u.id} user={u} />
          ))}
        </ul>
      )}
    </div>
  );
}