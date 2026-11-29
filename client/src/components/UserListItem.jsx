import { useState } from "react";
import { Link } from "react-router";
import { apiFetch } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "./Avatar.jsx";
import styles from "./UserListItem.module.css";

export default function UserListItem({ user }) {
  const { user: me } = useAuth();
  const [following, setFollowing] = useState(user.followedByMe);
  const [busy, setBusy] = useState(false);

  async function toggleFollow() {
    setBusy(true);
    try {
      const data = await apiFetch(`/users/${user.id}/follow`, {
        method: following ? "DELETE" : "POST",
      });
      setFollowing(data.following);
    } catch (err) {
      console.error(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className={styles.result}>
      <Avatar user={user} size={48} />
      <Link to={`/users/${user.id}`} className={styles.info}>
        <span className={styles.name}>{user.displayName || user.username}</span>
        <span className={styles.username}>@{user.username}</span>
      </Link>
      {user.id !== me.id && (
        <div className={styles.actions}>
          <button
            type="button"
            className={following ? "button button-outline button-small" : "button button-small"}
            onClick={toggleFollow}
            disabled={busy}
          >
            {following ? "Unfollow" : "Follow"}
          </button>
        </div>
      )}
    </li>
  );
}