import type {
  Account,
  AccountEditPayload,
  AccountPayload,
  BillPayment,
  BillPaymentResponse,
  MoneyTransfer,
} from "@/types";
import axiosClient from "./axiosClient";
import toast from "react-hot-toast";
import { transactionService } from "./transactions.service";
import { userService } from "./user.service";

export const accountService = {
  // getUserAccount: async (): Promise<Account> => {
  //   try {
  //     const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  //     console.log("User from sessionStorage:", user);

  //     if (!user || !user.accountId) {
  //       throw new Error("User not found or account ID is missing");
  //     }

  //     const response = await axiosClient.get(
  //       `/accountsapi/1.0.0/accounts/${user.accountId}`
  //     );

  //     if (!response.data) {
  //       throw new Error("No accounts found for this user.");
  //     }

  //     const mappedAccount: Account = {
  //       id: response.data.account_id,
  //       userId: response.data.customer_id,
  //       accountType: response.data.account_type,
  //       currency: response.data.currency,
  //       accountNumber: response.data.account_id,
  //       balance: response.data.balance,
  //       createdAt: new Date(response.data.created_at),
  //       status:
  //         response.data.status?.toLowerCase() === "active"
  //           ? "active"
  //           : "inactive",
  //     };

  //     return mappedAccount;
  //   } catch (error: any) {

  //     console.error("Error fetching user accounts:", error);
  //     throw error;
  //   }
  // },

  getUserAccountByUserId: async (): Promise<Account> => {
    try {
      const user = JSON.parse(sessionStorage.getItem("user") || "{}");
      console.log("User from sessionStorage:", user);

      if (!user) {
        throw new Error("User not found or account ID is missing");
      }

      const response = await axiosClient.get(
        `/accountsapi/1.0.0/accounts/customer/${user.id}`
      );

      if (!response.data) {
        throw new Error("No accounts found for this user.");
      }

      user.accountId = response.data.account_id;
      sessionStorage.setItem("user", JSON.stringify(user));

      const mappedAccount: Account = {
        id: response.data.account_id,
        userId: response.data.customer_id,
        accountType: response.data.account_type,
        currency: response.data.currency,
        accountNumber: response.data.account_id,
        balance: response.data.balance,
        createdAt: new Date(response.data.created_at),
        status:
          response.data.status?.toLowerCase() === "active"
            ? "active"
            : "inactive",
      };

      return mappedAccount;
    } catch (error: any) {

      console.error("Error fetching user accounts:", error);
      throw error;
    }
  },

  transferMoney: (payload: MoneyTransfer): Promise<void> => {
    return toast.promise(
      axiosClient.post(`/accountsapi/1.0.0/transfers`, payload)
        .then((response) => {
          console.log("Transfer response:", response);
          if (response.status === 200) {
            transactionService.saveRecentTransaction({
              type: "TRANSFER",
              entity: `To ${payload.toAccountNumber}`,
              date: new Date().toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }),
              amount: payload.amount.toString(),
              in: false,
            });
            return;
          } else {
            throw new Error(
              response.data?.message ||
              "Failed to transfer money. Insufficient funds or invalid account."
            );
          }
        }),
      {
        loading: "Transferring money...",
        success: "Money transferred successfully!",
        error: (err: any) =>
          err?.message ||
          "Failed to transfer money. Insufficient funds or invalid account.",
      }
    );
  },

  billPayment: (payload: BillPayment): Promise<BillPaymentResponse> => {
    const updatedPayload = {
      creditCard: payload.creditCard,
      amount: payload.amount,
      currency: payload.currency,
      timestamp: payload.timestamp,
      merchant_id: payload.merchantId,
      merchant_name: payload.merchantName,
      order_reference: payload.orderReference,
    };

    return toast.promise(
      axiosClient.post(`/creditCard/1.0.0/payment`, updatedPayload)
        .then((response) => {
          if (response.status === 201 && response.data.status === "success") {
            transactionService.saveRecentTransaction({
              type: "PAYMENT",
              entity: payload.description || "Bill Payment",
              date: new Date().toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }),
              amount: payload.amount.toString(),
              in: false,
            });
            return {
              status: "success",
              transactionId: response.data.transactionId,
              amount: response.data.amount,
              currency: response.data.currency,
            };
          }
          throw new Error(
            response.data.message || "Failed to process bill payment"
          );
        }),
      {
        loading: "Processing bill payment...",
        success: "Bill payment processed successfully!",
        error: (err: any) =>
          err?.message || "Failed to process bill payment.",
      }
    );
  },

  addAccount: async (payload: AccountPayload): Promise<void> => {
    toast.promise(
      (async () => {
        // Get customer id
        const response = await userService.getuserProfileByUsername(payload.username);
        // Post account creation
        const res = await axiosClient.post(`/accountsapi/1.0.0/accounts`, {
          customer_id: response,
          account_type: payload.accountType,
          currency: payload.currency,
          initial_balance: payload.initialDeposit,
        });
        if (res.status !== 200) {
          throw new Error("Failed to create account");
        }
      })(),
      {
        loading: "Creating account...",
        success: "Account created successfully!",
        error: (err: any) => err?.message || "Failed to create account.",
      }
    )
  },

  editAccount: (payload: AccountEditPayload): Promise<void> => {
    let updatedPayload = {};
    if (payload.accountType) {
      updatedPayload = {
        account_type: payload.accountType,
      };
    } else if (
      payload.transactionType === "withdraw"
    ) {
      updatedPayload = {
        amount: -(payload.amount ?? 0),
      };
    } else if (
      payload.transactionType === "deposit") {
      updatedPayload = {
        amount: payload.amount,
      };
    }
    else if (payload.status) {
      updatedPayload = {
        status: payload.status === "active" ? "ACTIVE" : "DISABLED",
      };
    } else {
      return Promise.reject(new Error("Invalid payload for account edit"));
    }

    console.log("edit acc", updatedPayload)

    return toast.promise(
      axiosClient.patch(
        `/accountsapi/1.0.0/accounts/${payload.accountNumber}`,
        updatedPayload
      ).then((response) => {
        console.log("Edit account response:", response);
        if (response.status === 200) {
          if (payload.transactionType === "withdraw") {
            console.log("Saving withdrawal transaction");
            transactionService.saveRecentTransaction({
              type: "WITHDRAWAL",
              entity: "",
              date: new Date().toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }),
              amount: payload.amount?.toString() || "0",
              in: false,
            });
          } else if (payload.transactionType === "deposit") {
            console.log("Saving deposit transaction");
            transactionService.saveRecentTransaction({
              type: "DEPOSIT",
              entity: "",
              date: new Date().toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }),
              amount: payload.amount?.toString() || "0",
              in: true,
            });
          }
        } else {
          throw new Error("Failed to update account");
        }
      }),
      {
        loading: "Updating account...",
        success: `Account ${payload.transactionType || "update"} successful!`,
        error: (err: any) =>
          err?.message ||
          `Failed to ${payload.transactionType || "update"} account. Please try again.`,
      }
    );
  },

  getAllAccounts: async (): Promise<Account[]> => {
    try {
      const response = await axiosClient.get(`/accountsapi/1.0.0/accounts`);

      if (response.status === 200 && Array.isArray(response.data)) {
        return response.data.map((account: any) => ({
          id: account.account_id,
          userId: account.customer_id,
          accountType: account.account_type,
          currency: account.currency,
          accountNumber: account.account_id,
          balance: account.balance,
          createdAt: new Date(account.created_at),
          status:
            account.status?.toLowerCase() === "active" ? "active" : "inactive",
        }));
      } else {
        throw new Error("No accounts found");
      }
    } catch (error: any) {
      console.error("Error fetching accounts:", error);
      throw error;
    }
  },

};
