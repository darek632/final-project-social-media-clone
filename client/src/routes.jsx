import { Navigate } from "react-router";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Home from "./pages/Home.jsx";
import Feed from "./pages/Feed.jsx";
import PostDetail from "./pages/PostDetail.jsx";
import PostForm from "./pages/PostForm.jsx";
import AppLayout from "./components/AppLayout.jsx";
import UserProfile from "./pages/UserProfile.jsx";
import EditProfile from "./pages/EditProfile.jsx";
import SearchResults from "./pages/SearchResults.jsx";
import FollowList from "./pages/FollowList.jsx";



const routes = [
  { path: "/login", element: <Login /> },
  { path: "/signup", element: <Signup /> },
  {
    element: <ProtectedRoute />,
    children: [
        {
          path: "/",
          element: <AppLayout/>,
          children: [
          { index: true, element: <Feed /> },
          { path: "posts/new", element: <PostForm /> },
          { path: "posts/:postId", element: <PostDetail /> },
          { path: "posts/:postId/edit", element: <PostForm /> },
          { path: "users/:userId", element: <UserProfile /> },
          { path: "settings", element: <EditProfile/>},
          { path: "search", element: <SearchResults /> },
          { path: "users/:userId/followers", element: <FollowList type="followers" /> },
          { path: "users/:userId/following", element: <FollowList type="following" /> },

          ]
        }
        
        ],
      },
    
  { path: "*", element: <Navigate to="/" replace /> },
];

export default routes;