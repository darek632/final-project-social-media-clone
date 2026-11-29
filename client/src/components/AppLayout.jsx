import { useState } from "react";
import { Link, Outlet, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";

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
    <>
      <nav>
        <Link to="/">Home</Link> | <Link to="/posts/new">New post</Link> |{" "}
        <Link to="/search">People</Link> |{" "}

        <form onSubmit={handleSearch} role="search" style={{ display: "inline" }}>
          <input
            type="search"
            placeholder="Search users…"
            aria-label="Search users"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>{" "}

        | <Link to={`/users/${user.id}`}>{user.username}</Link> |{" "}
        <button onClick={handleLogout}>Log out</button>
      </nav>
      <main>
        <Outlet />
      </main>
    </>
  );
}