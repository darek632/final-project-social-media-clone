import { useParams } from "react-router";

export default function UserProfile() {
  const { userId, username } = useParams();
  return <>
  <h1>Profile for user {username}</h1>
  <h2>My posts</h2>
  <ul>
    <li>Post1</li>
    <li>Post2</li>
    <li>Post3</li>
  </ul>

  </>
}