import type { Transaction } from "@/types";

export const transactionService = {
  getRecentTransactions: async (): Promise<Transaction[]> => {
    const response = sessionStorage.getItem("recent_transactions");
    if (response) {
      return JSON.parse(response);
    }
    return [];
  },

  saveRecentTransaction: async (transaction: Transaction): Promise<void> => {
    console.log("Saving transaction:", transaction);
    const transactions = await transactionService.getRecentTransactions();
    transactions.unshift(transaction);
    if (transactions.length > 15) {
      transactions.pop();
    }
    console.log("Updated transactions:", transactions);
    sessionStorage.setItem("recent_transactions", JSON.stringify(transactions));
  },
};
