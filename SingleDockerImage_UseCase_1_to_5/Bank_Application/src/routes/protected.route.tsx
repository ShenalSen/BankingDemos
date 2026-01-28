import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface ProtectedRouteProps {
  children: React.ReactNode;
  role: string; 
}

interface User {
  userId: string;
  role: string;
}

const ProtectedRoute = ({ children, role }: ProtectedRouteProps) => {
  const navigate = useNavigate();

  useEffect(() => {
    const userString = sessionStorage.getItem("user");
    const user: User | null = userString ? JSON.parse(userString) : null;
    if (!user) {
      navigate("/", { replace: true }); // Redirect to home if not logged in
    }
    if (role && user?.role !== role) {
      navigate("/", { replace: true }); // Redirect to home if role does not match
    }

  }, [navigate]);

  return <>{children}</>;
};

export default ProtectedRoute;
