import type { AccountPayload } from "@/types";

const response = {
  username: "bank_user11",
  account_type: "savings",
  currency: "USD",
  initial_deposit: 1000.0,
};

const AccountFloatingContent = ({
  setData,
}: {
  setData?: (data: AccountPayload) => void;
}) => {
  const handleClick = () => {
    if (setData)
      setData({
        username: response.username,
        accountType: response.account_type as "savings" | "checking" | "credit",
        currency: response.currency as "USD" | "EUR" | "GBP" | "LKR",
        initialDeposit: response.initial_deposit,
      });
  };

  return (
    <div>
      <div className="flex gap-2 mb-4">
        <button
          className="px-3 py-1 text-xs rounded-full border font-semibold bg-green-500 text-white border-green-600 transition"
          disabled
        >
          Success
        </button>
      </div>
      <div
        className="group flex items-start gap-3 rounded-2xl shadow-sm border px-4 py-3 cursor-pointer transition border-green-200 bg-green-50 hover:shadow-lg hover:scale-[1.01] focus:shadow-lg focus:scale-[1.01] hover:border-blue-400 focus:border-blue-400"
        tabIndex={0}
        role="button"
        onClick={handleClick}
      >
        <span className="flex w-8 h-8 rounded-full font-bold items-center justify-center text-lg mt-1 bg-green-100 text-green-600 transition">
          ✔
        </span>
        <div className="flex flex-col justify-center w-full">
          <div className="font-semibold text-base mb-2 text-green-800">
            Success
          </div>
          <div className="text-xs text-gray-500 font-mono">
            User ID: {response.username}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Type: {response.account_type}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Currency: {response.currency}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Initial Deposit: {response.initial_deposit}
          </div>
        </div>
        <span className="opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition ml-2 text-blue-500 translate-x-[-10px] group-hover:translate-x-0 group-focus:translate-x-0">
          →
        </span>
      </div>
    </div>
  );
};

export default AccountFloatingContent;
