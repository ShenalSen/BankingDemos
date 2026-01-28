import type { AccountEditPayload } from "@/types";
// import { useState } from "react";

// const statuses = [
//   { key: "success", label: "Success", color: "green" },
// ] as const;

const responses: Record<
  "success",
  {
    accountNumber: string;
    amount: number;
  }
> = {
  success: {
    accountNumber: "43c51b6b-1",
    amount: 300.0,
  }
};

// type ResponseKey = keyof typeof responses;

const WithdrawDepositFloatingContent = ({
  type,
  setData,
}: {
  type: "deposit" | "withdraw";
  setData?: (data: AccountEditPayload) => void;
}) => {
  // const [selected, setSelected] = useState<ResponseKey>("success");
  // const res = responses[selected];
  const res = responses.success;

  const handleClick = () => {
    if (setData)
      setData({
        accountNumber: res.accountNumber,
        amount: res.amount,
        transactionType: type,
      });
  };

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {/* {statuses.map(({ key, label, color }) => (
          <button
            key={key}
            className={`px-3 py-1 text-xs rounded-full border font-semibold transition
              ${
                selected === key
                  ? color === "green"
                    ? "bg-green-500 text-white border-green-600"
                    : "bg-red-500 text-white border-red-600"
                  : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"
              }`}
            onClick={() => setSelected(key)}
          >
            {label}
          </button>
        ))} */}
      </div>
      <div
        className={`group flex items-start gap-3 rounded-2xl shadow-sm border px-4 py-3 cursor-pointer transition
          border-green-200 bg-green-50
          hover:shadow-lg hover:scale-[1.01] focus:shadow-lg focus:scale-[1.01]
          hover:border-blue-400 focus:border-blue-400
        `}
        tabIndex={0}
        role="button"
        onClick={handleClick}
      >
        <span
          className={`flex w-8 h-8 rounded-full font-bold items-center justify-center text-lg mt-1 transition
           bg-green-100 text-green-600`}
        >
          ✔
        </span>
        <div className="flex flex-col justify-center w-full">
          <div
            className={`font-semibold text-base mb-2 text-green-800 `}
          >
            {/* {statuses.find((s) => s.key === selected)?.label}{" "} */}
            {type === "withdraw" ? "Withdrawal" : "Deposit"}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Account Number: {res.accountNumber}
          </div>

          <div className="text-xs text-gray-500 font-mono">
            Amount: {res.amount}
          </div>
        </div>
        {/* Hover arrow cue */}
        <span className="opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition ml-2 text-blue-500 translate-x-[-10px] group-hover:translate-x-0 group-focus:translate-x-0">
          →
        </span>
      </div>
    </div>
  );
};

export default WithdrawDepositFloatingContent;
