
import { useState } from "react";
import { apiFetch } from "../api.js";
import styles from "./LikeButton.module.css";

export default function LikeButton({ postId, initialLiked, initialCount }) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (busy) return; // ignore double-clicks while a request is in flight
    setBusy(true);
    try {
      const data = await apiFetch(`/posts/${postId}/like`, {
        method: liked ? "DELETE" : "POST",
      });
      setLiked(data.liked);
      setCount(data.likeCount);
    } catch (err) {
      console.error(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button 
    onClick={toggle}
    disabled={busy}
    className={`button button-small ${liked ? styles.liked : "button-outline"}`}
    >
      {liked ? "♥" : "♡"} {count}
    </button>
  );
}