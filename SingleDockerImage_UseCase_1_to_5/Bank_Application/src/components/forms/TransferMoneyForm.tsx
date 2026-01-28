import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { bankList } from "@/consts";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { accountService } from "@/services/account.service";
import { useEffect } from "react";
import type { MoneyTransferExtended } from "@/types";

const formSchema = z.object({
  bank: z.string().min(1, {
    message: "Bank is required",
  }),
  accountNumber: z.string().min(1, {
    message: "Account number is required",
  }),
  beneficiaryName: z.string().min(1, {
    message: "Beneficiary name is required",
  }),
  amount: z.number().min(50, {
    message: "Minimum transfer amount is $50",
  }),
  remarks: z.string().optional(),
});

const TransferMoneyForm = ({
  setLeftColumnType,
  data,
  setData,
  fetchAccountDetails,
  fetchRecentTransactions
}: {
  setLeftColumnType?: (type: string) => void;
  data?: MoneyTransferExtended;
  setData?: (data: MoneyTransferExtended) => void;
  fetchAccountDetails?: () => void;
  fetchRecentTransactions?: () => void;
}) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      bank: "",
      accountNumber: "",
      beneficiaryName: "",
      amount: 0,
      remarks: "",
    },
  });

  useEffect(() => {
    if (data) {
      form.reset({
        bank: data.bank || "",
        accountNumber: data.toAccountNumber || "",
        beneficiaryName: data.beneficiaryName || "",
        amount: data.amount || 0,
        remarks: data.remarks || "",
      });
    }
  }, [data, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log("Transfer Money Form Submitted with values: ", values);

    const user = JSON.parse(sessionStorage.getItem("user") || "{}");

    if (!user || !user.accountId) {
      console.error("User not found or account ID is missing.");
      return;
    }

    await accountService
      .transferMoney({
        fromAccountNumber: user.accountId,
        toAccountNumber: values.accountNumber,
        amount: values.amount,
      })
      .then(() => {
        setLeftColumnType && setLeftColumnType("");
        fetchAccountDetails && fetchAccountDetails();
        fetchRecentTransactions && fetchRecentTransactions();
        form.reset();
        setData && setData({} as MoneyTransferExtended);
      })
      .catch((error) => {
        console.error("Error during money transfer:", error);
      });
  }

  return (
    <div className="w-full h-full">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col justify-between h-full"
        >
          <div className="flex flex-col gap-3">
            <FormField
              control={form.control}
              name="bank"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Bank</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a bank" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {bankList.map((bank) => (
                        <SelectItem key={bank.id} value={bank.id.toString()}>
                          {bank.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="accountNumber"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Account Number</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="Enter account number"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="beneficiaryName"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Beneficiary Name</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="Enter beneficiary name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Transfer Amount (USD)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Enter transfer amount"
                      {...field}
                      onChange={(e) => {
                        const value = e.target.value;
                        field.onChange(value === "" ? "" : parseInt(value, 10));
                      }}
                      value={field.value === 0 ? "" : field.value}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="remarks"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Remarks (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="Enter any remarks"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="mt-4 grid grid-col-1 md:grid-cols-2 gap-2">
            <Button
              type="button"
              className="uppercase w-full"
              variant="outline"
              onClick={() => {
                form.reset();
                setLeftColumnType && setLeftColumnType("");
                setData && setData({} as MoneyTransferExtended);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="uppercase w-full"
              variant="default"
            >
              Confirm Transfer
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default TransferMoneyForm;
