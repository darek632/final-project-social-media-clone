import { useAuth } from "../context/AuthContext.jsx";

export default function Home() {
  const { user, logout } = useAuth();
  return (
    <div>
      <h1>Logged in as {user.username}</h1>
      <button onClick={logout}>Log out</button>
    </div>
  );
}