import { BrowserRouter, Routes, Route } from "react-router-dom";
import CommonRoute from "@/routes/common.route";
import UserRoute from "@/routes/user.route";
import AdminRoute from "@/routes/admin.route";
import ProtectedRoute from "@/routes/protected.route";
import ManagerRoute from "@/routes/manager.route";
import TellerRoute from "@/routes/teller.route";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/*" element={<CommonRoute />} />
        <Route
          path="/user/*"
          element={
            <ProtectedRoute role="user">
              <UserRoute />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute role="admin">
              <AdminRoute />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manager/*"
          element={
            <ProtectedRoute role="manager">
              <ManagerRoute />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teller/*"
          element={
            <ProtectedRoute role="teller">
              <TellerRoute />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
