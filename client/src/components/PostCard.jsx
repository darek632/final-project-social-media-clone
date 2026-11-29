
import { Link } from "react-router";
import Avatar from "./Avatar.jsx";
import LikeButton from "./LikeButton.jsx";
import styles from "./PostCard.module.css";

export default function PostCard({ post, showAuthor = true }) {
  return (
    <article className={styles.card}>
      <div className={styles.meta}>
        {showAuthor && (
          <Link to={`/users/${post.author.id}`} className={styles.author}>
            <Avatar user={post.author} size={28} />
            {post.author.displayName ?? post.author.username}
          </Link>
        )}
        <span className={styles.date}>{new Date(post.createdAt).toLocaleDateString()}</span>
      </div>

      <h2 className={styles.title}>
        <Link to={`/posts/${post.id}`}>{post.title}</Link>
      </h2>
      <p className={styles.content}>{post.content}</p>

      <div className={styles.actions}>
        <LikeButton postId={post.id} initialLiked={post.likedByMe} initialCount={post._count.likes} />
        <Link to={`/posts/${post.id}`} className="button button-outline button-small">
           {post._count.comments}
        </Link>
      </div>
    </article>
  );
}