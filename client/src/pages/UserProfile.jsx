import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { apiFetch } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import ProfileCard from "../components/ProfileCard.jsx";
import PostCard from "../components/PostCard.jsx";
import styles from "./Profile.module.css";

export default function UserProfile() {
  const { userId } = useParams();
  const { user: me } = useAuth();

  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let ignore = false;
    setProfile(null);
    setError("");

    apiFetch(`/users/${userId}`)
      .then(({user}) => {
        if (!ignore) setProfile(user);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, [userId]);

  async function toggleFollow() {
    setBusy(true);
    try {
      const data = await apiFetch(`/users/${profile.id}/follow`, {
        method: profile.followedByMe ? "DELETE" : "POST",
      });
      setProfile((p) => ({
        ...p,
        followedByMe: data.following,
        _count: { ...p._count, followers: data.followerCount },
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setBusy(false);
    }
  }

  if (error) return <div className={styles.page}><p className="form-error">{error}</p></div>;
  if (!profile) return <p className="note">Loading…</p>;

  const isMe = profile.id === me.id;

  return (
    <div className={styles.page}>
      <ProfileCard profile={profile}>
        {isMe ? (
          <Link to="/settings" className="button">Edit profile</Link>
        ) : (
          <button type="button" className="button" onClick={toggleFollow} disabled={busy}>
            {profile.followedByMe ? "Unfollow" : "Follow"}
          </button>
        )}
      </ProfileCard>

      <p className={styles.stats}>
        <Link to={`/users/${profile.id}/followers`}>
          <strong>{profile._count.followers}</strong> followers
        </Link>{" "}
        ·{" "}
        <Link to={`/users/${profile.id}/following`}>
          <strong>{profile._count.following}</strong> following
        </Link>
      </p>

      <h2 className={styles.sectionTitle}>Posts</h2>
      {profile.posts.length === 0 ? (
        <p className="note">No posts yet.</p>
      ) : (
        profile.posts.map((post) => <PostCard key={post.id} post={post} showAuthor={false} />)
      )}
    </div>
  );
}