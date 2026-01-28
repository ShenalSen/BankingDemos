import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Pencil, Eye, Users, Trash2 } from "lucide-react";
import AdminLayout from "@/layouts/AdminLayout";
import { useEffect, useState } from "react";
import ViewUserDetailsPopup from "@/components/modals/ViewUserDetailsPopup";
import type { User } from "@/types";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useNavigate } from "react-router-dom";
import EditUserDetailsPopup from "@/components/modals/EditUserDetailsPopup";
import DeleteUserPopup from "@/components/modals/DeleteUserPopup";
import FloatingCard from "@/components/cards/floating_card/FloatingCard";
import UserFloatingContent from "@/components/cards/floating_card/UserFloatingContent";
import { userService } from "@/services/user.service";

const USERS_PER_PAGE = 5;

// Skeleton loader for users table
const UserTableSkeleton = () => (
  <div className="min-w-[800px]">
    {/* Header skeleton */}
    <div className="grid grid-cols-5 font-medium border-b py-2 px-2 bg-gray-50 rounded-t">
      <Skeleton className="h-6 w-20" />
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-6 w-20 justify-self-end" />
    </div>
    {/* Row skeletons */}
    {Array.from({ length: USERS_PER_PAGE }).map((_, i) => (
      <div
        key={i}
        className="grid grid-cols-5 items-center border-b py-2 px-2"
      >
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-28" />
        <div className="flex gap-2 justify-end">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
      </div>
    ))}
  </div>
);

const UserManagement = () => {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [openModal, setOpenModal] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [userFormData, setUserFormData] = useState<User>();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    await userService
      .getAllUsers()
      .then((data) => {
        setUsers(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Failed to fetch users:", error);
        setUsers([]);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const totalUsers = users.length;
  const totalPages = Math.ceil(totalUsers / USERS_PER_PAGE);

  const paginatedUsers = users.slice(
    (currentPage - 1) * USERS_PER_PAGE,
    currentPage * USERS_PER_PAGE
  );

  const navigate = useNavigate();

  // Helper for page numbers if you want ellipsis for large number of pages (for 5, this is simple)
  const getPageNumbers = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (currentPage <= 3) {
      return [1, 2, 3, 4, "...", totalPages];
    }
    if (currentPage >= totalPages - 2) {
      return [
        1,
        "...",
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }
    return [
      1,
      "...",
      currentPage - 1,
      currentPage,
      currentPage + 1,
      "...",
      totalPages,
    ];
  };

  const pageNumbers = getPageNumbers();

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const handleViewUser = (user: User) => {
    setSelectedUser(user);
    setOpenModal("view");
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setOpenModal("edit");
  };

  const handleDeleteUser = (user: User) => {
    setSelectedUser(user);
    setOpenModal("delete");
  };

  const handleAddNewUser = () => {
    setSelectedUser(null);
    setOpenModal("add");
  };

  return (
    <AdminLayout>
      <div className="w-full min-h-[calc(100vh-150px)] flex flex-col">
        <Card className="w-full max-w-6xl mx-auto rounded-2xl shadow-md border">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-6">
              {/* Header */}
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-orange-50 p-3">
                  <Users size={24} className="text-orange-500" />
                </div>
                <h2 className="text-2xl font-semibold">Customers</h2>
              </div>
              {/* Actions */}
              <div className="flex flex-row justify-end gap-3 w-full lg:w-auto">
                <Button variant="outline" onClick={() => navigate("/admin")}>
                  Home
                </Button>
                <Button onClick={handleAddNewUser}>Add New Customer</Button>
              </div>
            </div>
            {/* User Table or Skeleton */}
            {loading ? (
              <UserTableSkeleton />
            ) : users && users.length > 0 ? (
              <>
                <div className="overflow-auto max-w-full">
                  <div className="min-w-[800px]">
                    <div className="grid grid-cols-6 font-medium border-b py-2 px-2 bg-gray-50 rounded-t">
                      <span>Username</span>
                      <span>Name</span>
                      <span>Email</span>
                      <span>Mobile Number</span>
                      <span>Address</span>
                      <span className="text-right pr-8">Actions</span>
                    </div>
                    {paginatedUsers.map((user, i) => (
                      <div
                        key={i}
                        className="grid grid-cols-6 items-center border-b last:border-b-0 py-2 px-2 hover:bg-orange-50 transition"
                      >
                        <span>{user.username}</span>
                        <span>{user.firstName + " " + user.lastName} </span>
                        <span className="truncate max-w-[160px]">
                          {user.email}
                        </span>
                        <span>{user.mobile}</span>
                        <span
                          className="truncate max-w-[160px]"
                          title={user.address}
                        >
                          {user.address}
                        </span>
                        <span className="flex justify-end gap-2 pr-8">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="hover:bg-orange-100"
                            onClick={() => handleViewUser(user)}
                          >
                            <Eye size={18} className="text-orange-500" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="hover:bg-orange-100"
                            onClick={() => handleEditUser(user)}
                          >
                            <Pencil size={18} className="text-orange-500" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="hover:bg-orange-100"
                            onClick={() => handleDeleteUser(user)}
                          >
                            <Trash2 size={18} className="text-red-500" />
                          </Button>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-end mt-4">
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious
                            onClick={() => handlePageChange(currentPage - 1)}
                            aria-disabled={currentPage === 1}
                            className={
                              currentPage === 1
                                ? "pointer-events-none opacity-50"
                                : ""
                            }
                          />
                        </PaginationItem>
                        {pageNumbers.map((num, idx) =>
                          num === "..." ? (
                            <PaginationItem key={idx}>
                              <PaginationEllipsis />
                            </PaginationItem>
                          ) : (
                            <PaginationItem key={num}>
                              <PaginationLink
                                isActive={currentPage === num}
                                onClick={() => handlePageChange(Number(num))}
                                className={
                                  currentPage === num
                                    ? "bg-primary text-white hover:bg-primary/90 hover:text-white "
                                    : ""
                                }
                              >
                                {num}
                              </PaginationLink>
                            </PaginationItem>
                          )
                        )}
                        <PaginationItem>
                          <PaginationNext
                            onClick={() => handlePageChange(currentPage + 1)}
                            aria-disabled={currentPage === totalPages}
                            className={
                              currentPage === totalPages
                                ? "pointer-events-none opacity-50"
                                : ""
                            }
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center text-gray-500 py-6">
                No users found. Please add a new user.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      {/* Modals */}
      <ViewUserDetailsPopup
        isOpen={openModal === "view"}
        onClose={() => setOpenModal("")}
        user={selectedUser}
      />
      <EditUserDetailsPopup
        isOpen={openModal === "edit"}
        onClose={() => setOpenModal("")}
        user={selectedUser}
        fetchData={fetchUsers}
        mode="edit"
      />
      <DeleteUserPopup
        isOpen={openModal === "delete"}
        onClose={() => setOpenModal("")}
        user={selectedUser}
        fetchData={fetchUsers}
      />
      <EditUserDetailsPopup
        isOpen={openModal === "add"}
        onClose={() => setOpenModal("")}
        user={null}
        mode="add"
        setData={setUserFormData}
        data={userFormData}
        fetchData={fetchUsers}
      />

      <FloatingCard isVisible={openModal === "add"}>
        <UserFloatingContent setData={setUserFormData} />
      </FloatingCard>
    </AdminLayout>
  );
};

export default UserManagement;
