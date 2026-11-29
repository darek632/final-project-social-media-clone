import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { apiFetch } from "../api.js"
import { useAuth } from "../context/AuthContext.jsx";;
import styles from "./Profile.module.css";

export default function PostForm() {
  const { postId } = useParams(); // undefined on /posts/new
  const isEdit = Boolean(postId); //boolean of undefined false for new post
  const navigate = useNavigate();
  const {user} = useAuth();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(isEdit);

  // editing load the existing post into the form
  useEffect(() => {
    if (!isEdit) return;
    const post = apiFetch(`/posts/${postId}`)
      .then(({post}) => {
    // JSON sends as object so need to take out the actual post object into its own object to access post key values
        if(post.author.id !== user.id) {
            navigate(`/posts/${postId}`, {replace: true});
            return;
        }
        setTitle(post.title);
        setContent(post.content)
        setLoading(false);
      })
      .catch(()=> navigate("/", {replace: true}));
     
  }, [postId, isEdit, user.id,navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors([]);
    try {
      const {post} = await apiFetch(isEdit ? `/posts/${postId}` : "/posts/create", {
        // same issue as in the edit, post comes in an object {post} so calling post.id gets undefined as post only has .post.
        method: isEdit ? "PUT" : "POST",
        body: { title, content },
      });
      navigate(`/posts/${post.id}`);
    } catch (err) {
      setErrors(err.errors ?? [{ msg: err.message }]);
    }
  }

  if (loading) return <p>Loading…</p>;

  return (
  <form className={styles.form} onSubmit={handleSubmit}>
    <h2>{isEdit ? "Edit post" : "New post"}</h2>

    <div className={styles.field}>
      <label htmlFor="title">Title</label>
      <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
    </div>

    <div className={styles.field}>
      <label htmlFor="content">Content</label>
      <textarea id="content" rows={8} value={content} onChange={(e) => setContent(e.target.value)} />
    </div>

    {errors.length > 0 && (
      <div className="form-error">
        {errors.map((err, i) => <div key={i}>{err.msg}</div>)}
      </div>
    )}

    <div>
      <button type="submit" className="button">{isEdit ? "Save" : "Post"}</button>
    </div>
  </form>
);
}