import { useState } from "react";
import { Link,NavLink, Outlet, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import styles from "./AppLayout.module.css";
import Avatar from "./Avatar.jsx"

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");

  function handleSearch(e) {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className={styles.app}>
      <header className={styles.topbar}>
        <Link to="/" className={styles.logo}>Reddily</Link>

        <form className={styles.search} onSubmit={handleSearch} role="search">
          <input
            type="search"
            placeholder="Search users…"
            aria-label="Search users"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="button button-small">Search</button>
        </form>

        <nav className={styles.nav}>
          <NavLink to="/" end className="button button-outline button-small">Feed</NavLink>
          <NavLink to="/search" className="button button-outline button-small">People</NavLink>
          <NavLink to="/posts/new" className="button button-small">New post</NavLink>
          <NavLink to={`/users/${user.id}`} aria-label="Your profile">
            <Avatar user={user} size={36} />
          </NavLink>
          <button type="button" className="button button-outline button-small" onClick={handleLogout}>
            Log out
          </button>
        </nav>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}