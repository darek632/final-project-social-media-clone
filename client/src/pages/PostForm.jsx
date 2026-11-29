import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { apiFetch } from "../api.js"
import { useAuth } from "../context/AuthContext.jsx";;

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
    <form onSubmit={handleSubmit}>
      <h1>{isEdit ? "Edit post" : "New post"}</h1>

      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>

      <label>
        Content
        <textarea value={content} onChange={(e) => setContent(e.target.value)} />
      </label>

      {errors.length > 0 && (
        <ul>
          {errors.map((err, i) => <li key={i}>{err.msg}</li>)}
        </ul>
      )}

      <button type="submit">{isEdit ? "Save" : "Post"}</button>
    </form>
  );
}