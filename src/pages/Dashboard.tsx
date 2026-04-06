import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const DashboardPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to upload page instead of showing dashboard
    navigate("/upload", { replace: true });
  }, [navigate]);

  // Return null while redirecting
  return null;
};

export default DashboardPage;
