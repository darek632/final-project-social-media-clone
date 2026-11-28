import { Navigate } from "react-router";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Home from "./pages/Home.jsx";



const routes = [
  { path: "/login", element: <Login /> },
  { path: "/signup", element: <Signup /> },
  {
    element: <ProtectedRoute />,
    children: [
          {path: "/", element: <Home />}
        ],
      },
    
  { path: "*", element: <Navigate to="/" replace /> },
];

export default routes;