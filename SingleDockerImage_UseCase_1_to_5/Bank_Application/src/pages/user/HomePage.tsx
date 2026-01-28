import Layout from "@/layouts/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ActionButton from "@/components/ActionButton";
import {
  ArrowLeftRight,
  CircleArrowLeft,
  CircleArrowRight,
  Receipt,
  Phone,
  GlassWater,
  Zap,
  BookOpen,
  Tv,
  HeartPulse,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import BillPaymentPopup from "@/components/modals/BillPaymentPopup";
import TransferMoneyForm from "@/components/forms/TransferMoneyForm";
import StatusBadge from "@/components/StatusBadge";
import CreditCardRequestFrom from "@/components/forms/CreditCardRequestForm";
import FloatingCard from "@/components/cards/floating_card/FloatingCard";
import BillFloatingContent from "@/components/cards/floating_card/BillFloatingContent";
import TransferFloatingContent from "@/components/cards/floating_card/TransferFloatingContent";
import CreditCardFloatingContent from "@/components/cards/floating_card/CreditCardFloatingContent";
import type {
  Account,
  BillPayment,
  CreditCardRequest,
  CreditCardStatus,
  MoneyTransferExtended,
  Transaction,
} from "@/types";
import { accountService } from "@/services/account.service";
import { transactionService } from "@/services/transactions.service";
import { requestService } from "@/services/request.service";

export const billers = [
  { icon: <Phone size={32} strokeWidth={1.5} />, label: "TELCO" },
  { icon: <GlassWater size={32} strokeWidth={1.5} />, label: "WATER" },
  { icon: <Zap size={32} strokeWidth={1.5} />, label: "ELECTRICITY" },
  { icon: <BookOpen size={32} strokeWidth={1.5} />, label: "EDUCATION" },
  { icon: <Tv size={32} strokeWidth={1.5} />, label: "TELEVISION" },
  { icon: <HeartPulse size={32} strokeWidth={1.5} />, label: "HOSPITAL" },
];

const PAGE_SIZE = 5;

const HomePage = () => {
  const [actionButtonValue, setActionButtonValue] = useState("");
  const [billPayementSelectedValue, setBillPaymentSelectedValue] = useState("");

  const [transferMoneyFormData, setTransferMoneyFormData] =
    useState<MoneyTransferExtended>();
  const [billPaymentFormData, setBillPaymentFormData] = useState<BillPayment>();
  const [creditCardFormData, setCreditCardFormData] =
    useState<CreditCardRequest>();
  const [creaditCardRequestStatus, setCreaditCardRequestStatus] = useState<CreditCardStatus
  >();


  const [accDetails, setAccDetails] = useState<Account | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>()

  const [page, setPage] = useState(1);

  const totalPages = Math.ceil((recentTransactions?.length || 0) / PAGE_SIZE);

  const pageTransactions = recentTransactions
    ? recentTransactions.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    : [];

  const fetchAccountDetails = async () => {
    try {
      const account = await accountService.getUserAccountByUserId();
      if (account) {
        setAccDetails(account);
      }

    } catch (error) {
      console.error("Error fetching account details:", error);
    }
  };
  const fetchCreditCardStatus = async () => {
    try {
      const status = await requestService.creditCardRequestStatus();
      setCreaditCardRequestStatus(status)
      console.log("Credit Card Request Status:", status);
    } catch (error) {
      console.error("Error fetching user profile:", error);
    }
  };

  const fetchRecentTransactions = async () => {
    try {
      const transactions = await transactionService.getRecentTransactions();
      console.log("Recent Transactions:", transactions);
      setRecentTransactions(transactions);
    } catch (error) {
      console.error("Error fetching recent transactions:", error);
    }
  }

  useEffect(() => {
    fetchCreditCardStatus();
    fetchAccountDetails();
    fetchRecentTransactions();
  }, []);

  const handleClick = (value: string) => {
    // in mobile view, scroll to the to the bottom of the page without id
    if (window.innerWidth < 768) {
      window.scrollTo({
        top: document.body.scrollHeight + 200,
        behavior: "smooth",
      });
    }
    setActionButtonValue(value);
  };

  const isFloatingCardVisible =
    (actionButtonValue === "bill-payments" &&
      billPayementSelectedValue !== "") ||
    actionButtonValue === "transfer" ||
    actionButtonValue === "credit-card";

  return (
    <Layout>
      <div className="flex flex-col md:flex-row gap-6 md:p-8 items-stretch h-full min-h-[calc(100vh-580px)]">
        {/* Left Section: stretch both cards to fill the height */}
        <div className="flex flex-col gap-6 w-full md:max-w-md h-full">
          {/* Account Balance */}
          <Card className="rounded-xl flex-none">
            <CardContent className="px-6 flex flex-col">
              <span className="text-gray-400 text-xs mb-1 tracking-wider">
                {accDetails?.accountNumber || "835702923357"}{" "}
              </span>
              <div className="flex flex-col items-center gap-3">
                <span className="text-4xl font-bold text-primary leading-none">
                  $
                  {accDetails?.balance ? accDetails.balance.toFixed(2) : "0.00"}
                </span>
                <span className="text-gray-400 text-xs mb-2">
                  Available Balance (USD $)
                </span>
              </div>
              <span className="text-gray-500 text-xs mt-2 capitalize">
                {accDetails?.accountType
                  ? accDetails.accountType.toUpperCase()
                  : "SAVINGS"}{" "}
                Account
              </span>
            </CardContent>
          </Card>

          {/* Quick Actions & Credit Card Status */}
          <Card className="rounded-xl flex-1 flex flex-col">
            {actionButtonValue === "bill-payments" ? (
              <CardContent className="flex flex-col items-center  px-6 min-h-[285px]">
                {/* Grid of biller buttons */}
                <div className="grid grid-cols-3 gap-y-4 gap-x-10 mb-10">
                  {billers.map((biller) => (
                    <ActionButton
                      key={biller.label}
                      icon={biller.icon}
                      label={biller.label}
                      onClick={() => {
                        setBillPaymentSelectedValue(biller.label);
                        setActionButtonValue("bill-payments");
                      }}
                    />
                  ))}
                </div>
                {/* Back button */}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setActionButtonValue("")}
                >
                  BACK
                </Button>
              </CardContent>
            ) : (
              <CardContent className="px-6 flex flex-col h-full flex-1 justify-between min-h-[285px]">
                <div className="flex items-center gap-20 mb-5">
                  <ActionButton
                    icon={<ArrowLeftRight />}
                    label="FUND TRANSFER"
                    onClick={() => handleClick("transfer")}
                  />
                  <ActionButton
                    icon={<Receipt />}
                    label="BILL PAYMENTS"
                    onClick={() => setActionButtonValue("bill-payments")}
                  />
                </div>
                {/* Credit Card Status */}
                <div className="flex flex-col">

                  {
                    creaditCardRequestStatus && (
                      <>
                        <div className="mb-2 mt-2 text-sm text-gray-600">
                          Credit Card Request Status
                        </div>
                        <div className="mb-4">
                          <StatusBadge status={creaditCardRequestStatus?.cms_status ?? "PENDING"} />
                        </div>
                        <div>
                          {
                            creaditCardRequestStatus.message && (
                              <div className="text-sm text-gray-500">
                                {creaditCardRequestStatus.message}
                              </div>
                            )
                          }
                        </div>
                      </>

                    )
                  }


                  <Button
                    className="w-full"
                    onClick={() => handleClick("credit-card")}
                    disabled={creaditCardRequestStatus?.cms_status === "APPROVED" || creaditCardRequestStatus?.cms_status === "PENDING"}
                  >
                    {
                      creaditCardRequestStatus?.cms_status === "APPROVED" ? "Already Request" :
                        creaditCardRequestStatus?.cms_status === "PENDING" ? "In Approval" :
                          creaditCardRequestStatus?.cms_status === "REJECTED" ? "Request Again" :
                            "Request Credit Card"
                    }
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>
        </div>

        {/* Right Section - Recent Transactions */}
        <div className="w-full flex-1 flex flex-col">
          <Card className="rounded-xl flex-1 flex flex-col h-full">
            {actionButtonValue === "transfer" ? (
              <CardContent className="flex flex-col md:flex-row gap-8 h-full">
                {/* Transfer Form Section */}
                <div className="w-full xl:max-w-xl">
                  <TransferMoneyForm
                    setLeftColumnType={() => setActionButtonValue("")}
                    data={transferMoneyFormData}
                    setData={setTransferMoneyFormData}
                    fetchAccountDetails={fetchAccountDetails}
                    fetchRecentTransactions={fetchRecentTransactions}
                  />
                </div>

                {/* Tips Section */}
                <div className="hidden xl:flex flex-1 flex-col justify-center items-center bg-gray-50 rounded-xl p-8\4 shadow-sm">
                  <div className="max-w-sm text-center">
                    <h3 className="font-semibold text-lg mb-3">
                      Tips for Safe Transfers
                    </h3>
                    <ul className="text-sm text-gray-600 list-disc list-inside space-y-2 text-left">
                      <li>Double check the account number.</li>
                      <li>Transfers are instant and irreversible.</li>
                      <li>Contact support if you have issues.</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            ) : actionButtonValue === "credit-card" ? (
              <CardContent
                className="flex flex-col md:flex-row gap-8 h-full"
                id="credit-card-request-form"
              >
                <div className="w-full xl:max-w-xl">
                  <CreditCardRequestFrom
                    setLeftColumnType={() => setActionButtonValue("")}
                    data={creditCardFormData}
                    setData={setCreditCardFormData}
                    fetchData={fetchCreditCardStatus}
                  />
                </div>
                <div className="hidden xl:flex flex-1 flex-col justify-center items-center bg-gray-50 rounded-xl p-8 shadow-sm">
                  <div className="max-w-sm text-center">
                    <h3 className="font-semibold text-lg mb-3">
                      Why request a credit card?
                    </h3>
                    <ul className="text-sm text-gray-600 list-disc list-inside space-y-2 text-left">
                      <li>Shop online with confidence.</li>
                      <li>Track expenses with ease.</li>
                      <li>Access exclusive offers & rewards.</li>
                      <li>Enjoy global acceptance.</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            ) : (
              <CardContent className=" px-6 flex-1 flex flex-col">
                <h3 className="text-lg font-semibold mb-4">Recent Transactions</h3>
                <div className="flex flex-col gap-5 flex-1">
                  {pageTransactions.length > 0 ? (
                    pageTransactions.map((tx, i) => (
                      <div
                        key={i + (page - 1) * PAGE_SIZE}
                        className="flex items-center justify-between border-b last:border-0 pb-2"
                      >
                        <div className="flex items-center gap-3">
                          <span>
                            {!tx.in ? (
                              <CircleArrowLeft className="text-red-500" size={20} />
                            ) : (
                              <CircleArrowRight className="text-green-500" size={20} />
                            )}
                          </span>
                          <div>
                            <div className="font-bold text-xs tracking-wider">{tx.type}</div>
                            <div className="text-xs text-gray-400">{tx.date}</div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <div className="font-semibold text-xs">
                            {tx.entity || <span className="opacity-0">-</span>}
                          </div>
                          <div
                            className={
                              !tx.in
                                ? "text-red-500 font-semibold"
                                : "text-green-600 font-semibold"
                            }
                          >
                            {tx.amount}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-gray-500">
                      No recent transactions found.
                    </div>
                  )}
                </div>
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-end items-center gap-4 mt-4">
                    <Button
                      onClick={() => setPage((p) => Math.max(p - 1, 1))}
                      disabled={page === 1}
                    >
                      <ChevronLeft />
                    </Button>

                    <Button
                      // className="px-2 py-1 text-sm rounded border disabled:opacity-50"
                      onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                      disabled={page === totalPages}
                    >
                      <ChevronRight />
                    </Button>
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        </div>
      </div>

      {/* Bill Payment Modal */}
      <BillPaymentPopup
        isOpen={billPayementSelectedValue !== ""}
        onClose={() => setBillPaymentSelectedValue("")}
        selectedValue={billPayementSelectedValue}
        data={billPaymentFormData}
        setData={setBillPaymentFormData}
        fetchRecentTransactions={fetchRecentTransactions}
      />

      {/* Floating Card */}
      <FloatingCard isVisible={isFloatingCardVisible}>
        {actionButtonValue === "bill-payments" &&
          billPayementSelectedValue !== "" && (
            <BillFloatingContent setData={setBillPaymentFormData} />
          )}
        {actionButtonValue === "transfer" && (
          <TransferFloatingContent setData={setTransferMoneyFormData} transferAmount={(accDetails?.balance ?? 0) + 100} />
        )}
        {actionButtonValue === "credit-card" && (
          <CreditCardFloatingContent setData={setCreditCardFormData} />
        )}
      </FloatingCard>
    </Layout>
  );
};

export default HomePage;
