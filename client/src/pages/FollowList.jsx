import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { apiFetch } from "../api.js";
import UserListItem from "../components/UserListItem.jsx";
import styles from "./UserList.module.css";

export default function FollowList({ type }) {   // type = "followers" or "following"
  const { userId } = useParams();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");

    apiFetch(`/users/${userId}/${type}`)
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
  }, [userId, type]);

  return (
    <div className={styles.page}>
      <Link to={`/users/${userId}`}> Back to profile</Link>
      <h1 className={styles.heading}>{type === "followers" ? "Followers" : "Following"}</h1>

      {error && <p className="form-error">{error}</p>}
      {loading && <p className="note">Loading…</p>}
      {!loading && users.length === 0 && (
        <p className="note">
          {type === "followers" ? "No followers yet." : "Not following anyone yet."}
        </p>
      )}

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