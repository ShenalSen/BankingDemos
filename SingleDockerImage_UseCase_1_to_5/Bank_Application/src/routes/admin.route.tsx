import { Routes, Route } from "react-router-dom";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import NotFoundPage from "@/pages/common/NotFoundPage";
import UserManagement from "@/pages/admin/UsersManagement";
import AccountsManagement from "@/pages/admin/AccountsManagement";
// import CreditCardReqManagement from "@/pages/admin/CreditCardReqManagement";

const AdminRoute = () => {
  return (
    <Routes>
      <Route path="/" element={<AdminDashboard />} />
      <Route path="/users" element={<UserManagement />} />
      <Route path="/accounts" element={<AccountsManagement />} />
      {/* <Route path="/credit-card-requests" element={<CreditCardReqManagement />} /> */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AdminRoute;
