import { Routes, Route } from "react-router-dom";
import NotFoundPage from "@/pages/common/NotFoundPage";
import TellerDashboard from "@/pages/teller/TellerDashboard";

const TellerRoute = () => {
  return (
    <Routes>
      <Route path="/" element={<TellerDashboard />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
export default TellerRoute;
