import { Link } from "react-router";
import LikeButton from "./LikeButton.jsx";

export default function PostCard({ post, showAuthor=true }) {
  return (
    <article>
        {showAuthor && (
              <div>
            <Link to={`/users/${post.author.id}`}>
            <img src={post.author.avatarUrl} alt="" width="24" height="24" />{" "}
            {post.author.displayName ?? post.author.username}
            </Link>{" "}
            · {new Date(post.createdAt).toLocaleDateString()}
            </div>
        )}
    

      <h2>
        <Link to={`/posts/${post.id}`}>{post.title}</Link>
      </h2>
      <p>{post.content}</p>

      <div>
        <LikeButton
          postId={post.id}
          initialLiked={post.likedByMe}
          initialCount={post._count.likes}
        />{" "}
        <Link to={`/posts/${post.id}`}> Comments {post._count.comments}</Link>
      </div>
    </article>
  );
}