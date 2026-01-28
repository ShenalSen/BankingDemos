import { Routes, Route } from "react-router-dom";
import ManagerDashboard from "@/pages/manager/ManagerDashboard";
import NotFoundPage from "@/pages/common/NotFoundPage";

const ManagerRoute = () => {
  return (
    <Routes>
      <Route path="/" element={<ManagerDashboard />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
export default ManagerRoute;
