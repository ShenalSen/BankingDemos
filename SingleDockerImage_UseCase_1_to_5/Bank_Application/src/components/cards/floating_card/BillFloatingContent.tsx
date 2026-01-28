import { useState } from "react";
import type { BillPayment } from "@/types";

const statuses = [
  { key: "success", label: "Success", color: "green" },
  { key: "failed", label: "Failed", color: "red" },
  { key: "fraud", label: "Fraudery Detected", color: "yellow" },
];

const responses = {
  success: {
    creditCard: {
      number: "1234-5678-9012-3456",
      expirationDate: "12/26",
      cvv: "123",
    },
    amount: 100.0,
    currency: "USD",
    merchent_id: "MERCHANT123",
    merchant_name: "Example Store",
    order_reference: "123568976514651",
    accountType: "savings",
  },
  failed: {
    creditCard: {
      number: "1234-5678-9012-3457",
      expirationDate: "12/26",
      cvv: "456",
    },
    amount: 90.0,
    currency: "USD",
    merchent_id: "MERCHANT678",
    merchant_name: "Example Store",
    order_reference: "123568976504651",
    accountType: "checking",
  },
  fraud: {
    creditCard: {
      number: "1234-5678-9012-3458",
      expirationDate: "12/26",
      cvv: "789",
    },
    amount: 150.0,
    currency: "USD",
    merchent_id: "MERCHANT123",
    merchant_name: "Example Store",
    order_reference: "123568976514651",
    accountType: "credit",
  },
};

type ResponseKey = keyof typeof responses;

const BillFloatingContent = ({
  setData,
}: {
  setData: (data: BillPayment) => void;
}) => {
  const [selected, setSelected] = useState<ResponseKey>("success");
  const res = responses[selected];

  const handleClick = () => {
    setData({
      creditCard: res.creditCard,
      amount: res.amount,
      currency: res.currency as "USD" | "EUR" | "GBP" | "LKR",
      merchantId: res.merchent_id,
      merchantName: res.merchant_name,
      timestamp: new Date().toISOString(),
      orderReference: res.order_reference,
      accountType: res.accountType as "savings" | "checking" | "credit",
    });
  };

  return (
    <div>
      {/* Status Buttons */}
      <div className="flex gap-2 mb-4">
        {statuses.map(({ key, label, color }) => (
          <button
            key={key}
            className={`px-3 py-1 text-xs rounded-full border font-semibold transition
            ${
              selected === key
                ? color === "green"
                  ? "bg-green-500 text-white border-green-600"
                  : color === "red"
                  ? "bg-red-500 text-white border-red-600"
                  : "bg-yellow-400 text-black border-yellow-500"
                : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"
            }`}
            onClick={() => setSelected(key as ResponseKey)}
          >
            {label}
          </button>
        ))}
      </div>
      {/* Card */}
      <div
        className={`group flex items-start gap-3 rounded-2xl shadow-sm border px-4 py-3 cursor-pointer transition
    ${
      selected === "success"
        ? "border-green-200 bg-green-50"
        : selected === "failed"
        ? "border-red-200 bg-red-50"
        : "border-yellow-300 bg-yellow-50"
    }
    hover:shadow-lg hover:scale-[1.01] focus:shadow-lg focus:scale-[1.01]
    hover:border-blue-400 focus:border-blue-400
  `}
        tabIndex={0}
        role="button"
        onClick={handleClick}
      >
        <span
          className={`flex w-8 h-8 rounded-full font-bold items-center justify-center text-lg mt-1 transition
      ${
        selected === "success"
          ? "bg-green-100 text-green-600"
          : selected === "failed"
          ? "bg-red-100 text-red-600"
          : "bg-yellow-100 text-yellow-700"
      }`}
        >
          {selected === "success" ? "✔" : selected === "failed" ? "✖" : "!"}
        </span>
        <div className="flex flex-col justify-center w-full">
          <div
            className={`font-semibold text-base mb-2 ${
              selected === "success"
                ? "text-green-800"
                : selected === "failed"
                ? "text-red-800"
                : "text-yellow-800"
            }`}
          >
            {statuses.find((s) => s.key === selected)?.label}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Card: {res.creditCard.number} <br />
            Expiry: {res.creditCard.expirationDate} <br />
            CVV: {res.creditCard.cvv}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Amount: {res.amount} {res.currency}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Account Type: {res.accountType}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Merchant Name: {res.merchant_name}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Merchant ID: {res.merchent_id}
          </div>
          <div className="text-xs text-gray-500 font-mono">
            Ref: {res.order_reference}
          </div>
        </div>
        {/* Right arrow hover cue */}
        <span className="opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition ml-2 text-blue-500 translate-x-[-10px] group-hover:translate-x-0 group-focus:translate-x-0">
          →
        </span>
      </div>
    </div>
  );
};

export default BillFloatingContent;
