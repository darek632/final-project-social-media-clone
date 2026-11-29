import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { apiFetch } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import LikeButton from "../components/LikeButton.jsx";
import Avatar from "../components/Avatar.jsx";
import styles from "./PostDetail.module.css";
import CommentMenu from "../components/CommentMenu.jsx";

export default function PostDetail() {
  const { postId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [error, setError] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState(null);

  useEffect(() => {
    apiFetch(`/posts/${postId}`)
      .then((data) => setPost(data.post)) 
      .catch((err) => setError(err.message));
  }, [postId]);

  async function addComment(e) {
    e.preventDefault();
    setCommentError(null);
    try {
      const {comment} = await apiFetch(`/posts/${postId}/comments`, {
        method: "POST",
        body: { content: commentText },
      });
      setPost((p) => ({ ...p, comments: [...p.comments, comment] }));
      setCommentText("");
    } catch (err) {
      setCommentError(err.message);
    }
  }

  async function deleteComment(commentId) {
    if (!confirm("Delete this comment?")) return;
    await apiFetch(`/posts/${postId}/comments/${commentId}`, { method: "DELETE" });
    setPost((p) => ({ ...p, comments: p.comments.filter((c) => c.id !== commentId) }));
  }

  async function deletePost() {
    if (!confirm("Delete this post?")) return;
    await apiFetch(`/posts/${postId}`, { method: "DELETE" });
    navigate("/");
  }

  if (error) return <p>{error}</p>;
  if (!post) return <p>Loading…</p>;

  const isAuthor = post.author.id === user.id;

  return (
  <div>
    <article className={styles.post}>
      <div className={styles.meta}>
        <Link to={`/users/${post.author.id}`} className={styles.author}>
          <Avatar user={post.author} size={32} />
          {post.author.displayName ?? post.author.username}
        </Link>
        <span className={styles.date}>{new Date(post.createdAt).toLocaleString()}</span>
      </div>

      <h1 className={styles.title}>{post.title}</h1>
      <p className={styles.content}>{post.content}</p>

      <div className={styles.actions}>
        <LikeButton postId={post.id} initialLiked={post.likedByMe} initialCount={post._count.likes} />
        {isAuthor && (
          <div className={styles.ownerActions}>
            <Link to={`/posts/${post.id}/edit`} className="button button-outline button-small">Edit</Link>
            <button type="button" className="button button-small" onClick={deletePost}>Delete</button>
          </div>
        )}
      </div>
    </article>

    <section className={styles.comments}>
      <h2 className={styles.commentsHeading}>Comments ({post.comments.length})</h2>

      <form className={styles.commentForm} onSubmit={addComment}>
        <textarea
          rows={3}
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Write a comment…"
          required
        />
        {commentError && <p className="form-error">{commentError}</p>}
        <button type="submit" className="button button-small">Comment</button>
      </form>

      {post.comments.length === 0 ? (
        <p className="note">No comments yet.</p>
      ) : (
        <ul className={styles.commentList}>
          {post.comments.map((c) => (
            <li key={c.id} className={styles.comment}>
              <div className={styles.commentMeta}>
                <Link to={`/users/${c.author.id}`} className={styles.author}>
                  <Avatar user={c.author} size={24} />
                  {c.author.displayName ?? c.author.username}
                </Link>
                <span className={styles.date}>{new Date(c.createdAt).toLocaleString()}</span>
                
                  {c.author.id === user.id && (
                  <CommentMenu onDelete={() => deleteComment(c.id)} />
                  )}


                 {/* {c.author.id === user.id && (
                  <button
                    type="button"
                    className={`button button-outline button-small ${styles.commentDelete}`}
                    onClick={() => deleteComment(c.id)}
                  >
                    Delete
                  </button>
                )}  */}
                
              </div>
              <p className={styles.commentBody}>{c.content}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  </div>
);
}