import type { MoneyTransferExtended } from "@/types";
import { useState } from "react";

const statuses = [
  { key: "success", label: "Success", color: "green" },
  { key: "failed", label: "Failed", color: "red" },
];
const responses = {
  success: {
    fromAccountNumber: "43c51b6b-1",
    toAccountNumber: "cdb12884-a",
    amount: 300.0,
    bank: { id: "10", name: "PNC Bank" },
    beneficiaryName: "John Doe",
  },
  failed: {
    fromAccountNumber: "43c51b6b-1",
    toAccountNumber: "cdb12884-a",
    amount: 1300.0,
    bank: { id: "4", name: "Capital One" },
    beneficiaryName: "Jane Smith",
  },
};

type ResponseKey = keyof typeof responses;

const TransferFloatingContent = ({
  setData,
  transferAmount,
}: {
  setData: (data: MoneyTransferExtended) => void;
  transferAmount?: number;
}) => {
  const [selected, setSelected] = useState<ResponseKey>("success");
  const res = responses[selected];

  const handleClick = () => () => {
    console.log(
      `From: ${res.fromAccountNumber}, To: ${res.toAccountNumber}, Amount: ${res.amount}`
    );
    setData({
      fromAccountNumber: res.fromAccountNumber,
      toAccountNumber: res.toAccountNumber,
      amount: "success" === selected ? res.amount : transferAmount || 0,
      bank: res.bank.id,
      beneficiaryName: res.beneficiaryName,
    });
  };

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {statuses.map(({ key, label, color }) => (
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
            onClick={() => setSelected(key as ResponseKey)}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        className={`group flex items-start gap-3 rounded-2xl shadow-sm border px-4 py-3 cursor-pointer transition 
              ${
                selected === "success"
                  ? "border-green-200 bg-green-50"
                  : "border-red-200 bg-red-50"
              }
              hover:shadow-lg hover:scale-[1.01] focus:shadow-lg focus:scale-[1.01]
              hover:border-blue-400 focus:border-blue-400
            `}
        tabIndex={0}
        onClick={handleClick()}
        role="button"
      >
        <span
          className={`flex w-8 h-8 rounded-full font-bold items-center justify-center text-lg mt-1 transition
    ${
      selected === "success"
        ? "bg-green-100 text-green-600"
        : "bg-red-100 text-red-600"
    }`}
        >
          {selected === "success" ? "➔" : "✖"}
        </span>
        <div className="flex flex-col justify-center w-full">
          <div
            className={`font-semibold text-base mb-2 ${
              selected === "success" ? "text-green-800" : "text-red-800"
            }`}
          >
            {statuses.find((s) => s.key === selected)?.label}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Bank : {res.bank.name}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Beneficiary: {res.beneficiaryName}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            From: {res.fromAccountNumber}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            To: {res.toAccountNumber}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Amount: ${"success" === selected ? res.amount : transferAmount || 0}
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

export default TransferFloatingContent;
