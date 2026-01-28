import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChevronsLeft, ChevronsRight, Wallet, User } from "lucide-react";
import AdminLayout from "@/layouts/AdminLayout";
import WithdrawDepositMoneyForm from "@/components/forms/WithdrawDepositMoneyForm";
import RecentUsersCard from "@/components/cards/RecentUsersCard";
import LeftCardTemplate from "@/components/cards/LeftCardTemplate";
import AddUserForm from "@/components/forms/AddUserForm";
import { useNavigate } from "react-router-dom";
import AddAccountForm from "@/components/forms/AddAccountForm";
import FloatingCard from "@/components/cards/floating_card/FloatingCard";
import WithdrawDepositFloatingContent from "@/components/cards/floating_card/WithdrawDepositFloatingContent";
import AccountFloatingContent from "@/components/cards/floating_card/AccountFloatingContent";
import UserFloatingContent from "@/components/cards/floating_card/UserFloatingContent";
import type {
  AccountPayload,
  User as UserProps,
  AccountEditPayload,
} from "@/types";
import financeImg from "@/assets/finance.svg"

const AdminDashboard = () => {
  const [leftColumnType, setLeftColumnType] = useState<string>("default");

  const [userFormData, setUserFormData] = useState<UserProps>();
  const [accountFormData, setAccountFormData] = useState<AccountPayload>();
  const [withdrawalDepositData, setWithdrawalDepositData] =
    useState<AccountEditPayload>();

  const navigate = useNavigate();

  const handleClick = (leftColumnType: string) => {
    // in mobile view, scroll to the to top of the page without id
    setLeftColumnType(leftColumnType);
    if (window.innerWidth < 768) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const isFloatingCardVisible =
    leftColumnType === "addUser" ||
    leftColumnType === "addAccount";

  return (
    <AdminLayout>
      <div className="flex flex-col lg:flex-row gap-6 justify-center">
        {/* Left Column */}
        {leftColumnType === "deposit" ? (
          <LeftCardTemplate
            id="deposit-money-form"
            title="Deposit Money"
            icon={<ChevronsRight size={20} />}
            cardContent={
              <WithdrawDepositMoneyForm
                type="deposit"
                setLeftColumnType={setLeftColumnType}
                data={withdrawalDepositData}
                setData={setWithdrawalDepositData}
              />
            }
          />
        ) : leftColumnType === "withdraw" ? (
          <LeftCardTemplate
            id="withdraw-money-form"
            title="Withdraw Money"
            icon={<ChevronsLeft size={20} />}
            cardContent={
              <WithdrawDepositMoneyForm
                type="withdraw"
                setLeftColumnType={setLeftColumnType}
                data={withdrawalDepositData}
                setData={setWithdrawalDepositData}
              />
            }
          />
        ) : leftColumnType == "addUser" ? (
          <LeftCardTemplate
            id="add-user-form"
            title="Add New Customer"
            icon={<User size={20} />}
            cardContent={
              <AddUserForm
                setLeftColumnType={setLeftColumnType}
                data={userFormData}
                setData={setUserFormData}
              />
            }
          />
        ) : leftColumnType == "addAccount" ? (
          <LeftCardTemplate
            id="add-account-form"
            title="Add New Account"
            icon={<Wallet size={20} />}
            cardContent={
              <AddAccountForm
                setLeftColumnType={setLeftColumnType}
                data={accountFormData}
                setData={setAccountFormData}
              />
            }
          />
        ) : (
          <RecentUsersCard setLeftColumnType={setLeftColumnType} />
        )}

        {/* Right Column */}
        <div className="flex flex-1 flex-col gap-4">
          {/* Top Row: Account Actions */}
          <Card className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 px-6 py-3">
            <div className="flex items-center gap-4">
              <div className="bg-orange-100 p-3 rounded-full">
                <Wallet className="text-orange-400" size={24} />
              </div>
              <p className="text-lg font-semibold">Account</p>
            </div>
            <div className="flex flex-col lg:flex-row gap-4">
              <Button
                variant="outline"
                onClick={() => navigate("/admin/accounts")}
              >
                Manage All Accounts
              </Button>
              <Button onClick={() => handleClick("addAccount")}>
                Add New Account
              </Button>
            </div>
          </Card>

          <div className="hidden md:flex justify-center i">
            <img
              src={financeImg}
              alt="Login Page Illustration"
              className="w-96 h-96"
            />
          </div>

          {/* Money Actions */}
          {/* <Card className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 px-6 py-3">
            <div className="flex items-center gap-4">
              <div className="bg-orange-100 p-3 rounded-full">
                <Coins className="text-orange-400" size={24} />
              </div>
              <p className="text-lg font-semibold">Money Actions</p>
            </div>
            <div className="flex flex-col lg:flex-row gap-4">
              <Button onClick={() => handleClick("withdraw")}>
                Withdraw Money
              </Button>
              <Button onClick={() => handleClick("deposit")}>
                Deposit Money
              </Button>
            </div>
          </Card> */}

          {/* Credit Card Approval */}
          {/* <CreditCardApprovalCard /> */}
        </div>

        {/* Floating Card for Forms */}
        <FloatingCard isVisible={isFloatingCardVisible}>
          {leftColumnType === "deposit" && (
            <WithdrawDepositFloatingContent
              type="deposit"
              setData={setWithdrawalDepositData}
            />
          )}
          {leftColumnType === "withdraw" && (
            <WithdrawDepositFloatingContent
              type="withdraw"
              setData={setWithdrawalDepositData}
            />
          )}
          {leftColumnType === "addUser" && (
            <UserFloatingContent setData={setUserFormData} />
          )}
          {leftColumnType === "addAccount" && (
            <AccountFloatingContent setData={setAccountFormData} />
          )}
        </FloatingCard>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
