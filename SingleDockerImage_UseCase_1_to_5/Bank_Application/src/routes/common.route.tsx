import { Routes, Route } from "react-router-dom";
import LoginPage from "@/pages/common/LoginPage";
import NotFoundPage from "@/pages/common/NotFoundPage";
import Callback from "@/pages/common/Callback";
import Logout from "@/pages/common/Logout";

const CommonRoute = () => {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/callback" element={<Callback />} />
      <Route path="/logout" element={<Logout />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default CommonRoute;
