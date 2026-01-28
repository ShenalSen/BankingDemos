import { useEffect, useState } from "react";
import AdminLayout from "@/layouts/AdminLayout";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Pencil, XCircle, Banknote, Eye } from "lucide-react";
import type { Account, AccountPayload } from "@/types";
import ViewAccountDetailsPopup from "@/components/modals/ViewAccountDetailsPopup";
import EditAccountDetailsPopup from "@/components/modals/EditAccountDetails";
import ChangeAccountStatusPopup from "@/components/modals/ChangeAccountStatusPopup";
import { useNavigate } from "react-router-dom";
import FloatingCard from "@/components/cards/floating_card/FloatingCard";
import AccountFloatingContent from "@/components/cards/floating_card/AccountFloatingContent";
import { accountService } from "@/services/account.service";

const ACCOUNTS_PER_PAGE = 5;

// Skeleton for table
const AccountsTableSkeleton = () => (
  <div className="min-w-[950px]">
    <div className="grid grid-cols-7 font-medium border-b py-2 px-2 bg-gray-50 rounded-t">
      <Skeleton className="h-6 w-28" />
      <Skeleton className="h-6 w-16" />
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-6 w-16" />
      <Skeleton className="h-6 w-20" />
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-6 w-32 justify-self-end" />
    </div>
    {Array.from({ length: ACCOUNTS_PER_PAGE }).map((_, i) => (
      <div
        key={i}
        className="grid grid-cols-7 items-center border-b py-2 px-2"
      >
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-4 w-14" />
        <Skeleton className="h-4 w-20" />
        <div className="flex gap-2 justify-end">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
      </div>
    ))}
  </div>
);

const statusBadge = (status: "active" | "inactive" | undefined) => (
  <Badge
    className={`capitalize ${
      status?.toLowerCase() === "active"
        ? "bg-green-50 text-green-700"
        : status?.toLowerCase() === "inactive"
        ? "bg-red-50 text-red-700"
        : "bg-gray-50 text-gray-700"
    }`}
  >
    {status}
  </Badge>
);

const AccountsManagement = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [openModal, setOpenModal] = useState("");
  const [accountFormData, setAccountFormData] = useState<AccountPayload>();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const fetchAccountsData = async () => {
    setLoading(true);
    await accountService
      .getAllAccounts()
      .then((data) => {
        setAccounts(data);
        setLoading(false);
      })
      .catch(() => {
        setAccounts([]);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchAccountsData();
  }, []);

  // Pagination logic
  const totalPages = Math.ceil(accounts.length / ACCOUNTS_PER_PAGE);
  const paginatedAccounts = accounts.slice(
    (currentPage - 1) * ACCOUNTS_PER_PAGE,
    currentPage * ACCOUNTS_PER_PAGE
  );

  // Optional: Pagination numbers (for ellipsis, like your user version)
  const getPageNumbers = () => {
    if (totalPages <= 5)
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 3) return [1, 2, 3, "...", totalPages];
    if (currentPage >= totalPages - 2)
      return [1, "...", totalPages - 2, totalPages - 1, totalPages];
    return [1, "...", currentPage, "...", totalPages];
  };
  const pageNumbers = getPageNumbers();

  // Actions
  const handleViewAccount = (acc: Account) => {
    setSelectedAccount(acc);
    setOpenModal("view");
  };
  const handleEditAccount = (acc: Account) => {
    setSelectedAccount(acc);
    setOpenModal("edit");
  };
  const handleChangeAccStatus = (acc: Account) => {
    setSelectedAccount(acc);
    setOpenModal("changeStatus");
  };
  const handleAddNewAccount = () => {
    setSelectedAccount(null);
    setOpenModal("add");
  };

  return (
    <AdminLayout>
      <div className="w-full min-h-[calc(100vh-150px)] flex flex-col">
        <Card className="w-full max-w-6xl mx-auto rounded-2xl shadow-md border">
          <CardContent className="p-6">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-6">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-orange-50 p-3">
                  <Banknote size={24} className="text-orange-500" />
                </div>
                <h2 className="text-2xl font-semibold">Accounts</h2>
              </div>
              <div className="flex flex-row justify-end gap-3 w-full lg:w-auto">
                <Button variant="outline" onClick={() => navigate("/admin")}>
                  Home
                </Button>
                <Button onClick={handleAddNewAccount}>Add New Account</Button>
              </div>
            </div>
            {loading ? (
              <AccountsTableSkeleton />
            ) : accounts && accounts.length > 0 ? (
              <>
                {/* Accounts Table */}
                <div className="overflow-auto max-w-full">
                  <div className="min-w-[950px]">
                    <div className="grid grid-cols-7 font-medium border-b py-2 px-2 bg-gray-50 rounded-t">
                      <span>Account Number</span>
                      <span>User Id</span>
                      <span>Account Type</span>
                      <span>Status</span>
                      <span>Currency</span>
                      <span>Balance</span>
                      <span className="text-right pr-8">Actions</span>
                    </div>
                    {paginatedAccounts.map((acc, i) => (
                      <div
                        key={i}
                        className="grid grid-cols-7 items-center border-b last:border-b-0 py-2 px-2 hover:bg-orange-50 transition"
                      >
                        <span>{acc.accountNumber}</span>
                        <span className="truncate max-w-[140px]">{acc.userId}</span>
                        <span className="uppercase">{acc.accountType}</span>
                        <span>{statusBadge(acc.status)}</span>
                        <span>{acc.currency}</span>
                        <span>{acc.balance}</span>
                        <span className="flex justify-end gap-2 pr-8">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="hover:bg-orange-100"
                            onClick={() => handleViewAccount(acc)}
                          >
                            <Eye size={18} className="text-orange-500" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="hover:bg-orange-100"
                            onClick={() => handleEditAccount(acc)}
                          >
                            <Pencil size={18} className="text-orange-500" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="hover:bg-orange-100"
                            onClick={() => handleChangeAccStatus(acc)}
                          >
                            <XCircle size={18} className="text-red-500" />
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
                            onClick={() =>
                              setCurrentPage((p) => Math.max(p - 1, 1))
                            }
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
                              {/* @ts-ignore */}
                              <span className="px-2 text-gray-500">...</span>
                            </PaginationItem>
                          ) : (
                            <PaginationItem key={num}>
                              <PaginationLink
                                isActive={currentPage === num}
                                onClick={() => setCurrentPage(Number(num))}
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
                            onClick={() =>
                              setCurrentPage((p) => Math.min(p + 1, totalPages))
                            }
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
                No accounts found. Please add an account to get started.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modals */}
      <ViewAccountDetailsPopup
        account={selectedAccount}
        isOpen={openModal === "view"}
        onClose={() => setOpenModal("")}
      />
      <EditAccountDetailsPopup
        account={selectedAccount}
        isOpen={openModal === "edit"}
        onClose={() => setOpenModal("")}
        fetchData={fetchAccountsData}
        mode="edit"
      />
      <ChangeAccountStatusPopup
        account={selectedAccount}
        isOpen={openModal === "changeStatus"}
        onClose={() => setOpenModal("")}
        fetchData={fetchAccountsData}
      />
      <EditAccountDetailsPopup
        account={selectedAccount}
        isOpen={openModal === "add"}
        onClose={() => setOpenModal("")}
        mode="add"
        data={accountFormData}
        setData={setAccountFormData}
        fetchData={fetchAccountsData}
      />

      <FloatingCard isVisible={openModal === "add"}>
        <AccountFloatingContent setData={setAccountFormData} />
      </FloatingCard>
    </AdminLayout>
  );
};

export default AccountsManagement;
