import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronsLeft, ChevronsRight, Coins } from "lucide-react";
import AdminLayout from "@/layouts/AdminLayout";
import WithdrawDepositMoneyForm from "@/components/forms/WithdrawDepositMoneyForm";
import FloatingCard from "@/components/cards/floating_card/FloatingCard";
import WithdrawDepositFloatingContent from "@/components/cards/floating_card/WithdrawDepositFloatingContent";
import type { AccountEditPayload } from "@/types";
import ATMImage from "@/assets/atm.svg";

const TellerDashboard = () => {
  const [leftColumnType, setLeftColumnType] = useState<string>("withdraw");

  const [withdrawalDepositData, setWithdrawalDepositData] =
    useState<AccountEditPayload>();

  const handleClick = (leftColumnType: string) => {
    // in mobile view, scroll to the to top of the page without id
    setLeftColumnType(leftColumnType);
    if (window.innerWidth < 768) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const isFloatingCardVisible =
    leftColumnType === "deposit" || leftColumnType === "withdraw";

  return (
    <AdminLayout name="Teller" url="/teller">
      <div className="flex flex-col lg:flex-row gap-6 justify-center">
        {/* Left Column */}
        {/* {leftColumnType === "deposit" ? (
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
        ) : leftColumnType === "withdraw" || leftColumnType === "default" ? (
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
        ) : (
          <RecentUsersCard setLeftColumnType={setLeftColumnType} />
        )} */}
        <div className="hidden md:block">
          <img
            src={ATMImage}
            alt="Login Page Illustration"
            className="w-96 h-96"
          />
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-4">
          {/* Money Actions */}
          <Card className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 px-6 py-3">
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
          </Card>
          <Card className="w-full  flex-shrink-0">
            <CardHeader className="flex flex-row items-center gap-4">
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full bg-orange-100 text-orange-400"
              >
                {leftColumnType === "deposit" ? (
                  <ChevronsRight size={20} />
                ) : leftColumnType === "withdraw" ||
                  leftColumnType === "default" ? (
                  <ChevronsLeft size={20} />
                ) : (
                  ""
                )}
              </Button>
              <CardTitle className="text-lg font-semibold">
                {leftColumnType === "deposit"
                  ? "Deposit Money"
                  : leftColumnType === "withdraw" ||
                    leftColumnType === "default"
                  ? "Withdraw Money"
                  : ""}
              </CardTitle>
            </CardHeader>
            <CardContent className="h-full">
              {leftColumnType === "deposit" ? (
                <WithdrawDepositMoneyForm
                  type="deposit"  
                  setLeftColumnType={setLeftColumnType}
                  data={withdrawalDepositData}
                  setData={setWithdrawalDepositData}
                />
              ) : leftColumnType === "withdraw" ||
                leftColumnType === "default" ? (
                <WithdrawDepositMoneyForm
                  type="withdraw"
                  setLeftColumnType={setLeftColumnType}
                  data={withdrawalDepositData}
                  setData={setWithdrawalDepositData}
                />
              ) : (
                ""
              )}
            </CardContent>
          </Card>
        </div>

        {/* Floating Card for Forms */}
        <FloatingCard isVisible={isFloatingCardVisible}>
          {leftColumnType === "deposit" && (
            <WithdrawDepositFloatingContent
              type="deposit"
              setData={setWithdrawalDepositData}
            />
          )}
          {(leftColumnType === "withdraw"||
                  leftColumnType === "default") && (
            <WithdrawDepositFloatingContent
              type="withdraw"
              setData={setWithdrawalDepositData}
            />
          )}
        </FloatingCard>
      </div>
    </AdminLayout>
  );
};

export default TellerDashboard;
