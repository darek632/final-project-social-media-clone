import { Link, Outlet, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <>
      <nav>
        <Link to="/">Home</Link> | <Link to="/posts/new">New post</Link> |{" "}
        <Link to={`/users/${user.id}`}>{user.username}</Link> |{" "}
        <button onClick={handleLogout}>Log out</button>
      </nav>
      <main>
        <Outlet />
      </main>
    </>
  );
}