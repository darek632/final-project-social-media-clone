import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { apiFetch } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import LikeButton from "../components/LikeButton.jsx";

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
      <p>
        <Link to={`/users/${post.author.id}`}>{post.author.username}</Link> ·{" "}
        {new Date(post.createdAt).toLocaleString()}
      </p>
      <h1>{post.title}</h1>
      <p>{post.content}</p>

      <LikeButton postId={post.id} initialLiked={post.likedByMe} initialCount={post._count.likes} />

      {isAuthor && (
        <div>
          <Link to={`/posts/${post.id}/edit`}>Edit</Link>{" "}
          <button onClick={deletePost}>Delete</button>
        </div>
      )}

      <h2>Comments</h2>

      <form onSubmit={addComment}>
        <textarea
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Write a comment…"
          required
        />
        <button type="submit">Comment</button>
        {commentError && <p>{commentError}</p>}
      </form>

      {post.comments.length === 0 && <p>No comments yet.</p>}
      <ul>
        {post.comments.map((c) => (
          <li key={c.id}>
            <strong>{c.author.username}</strong>: {c.content}
            {c.author.id === user.id && (
              <button onClick={() => deleteComment(c.id)}>Delete</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}