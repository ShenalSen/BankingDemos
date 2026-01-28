import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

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
import type { AccountEditPayload } from "@/types";
import { useEffect } from "react";
import { accountService } from "@/services/account.service";

const formSchema = z.object({
  accountId: z.string().min(1, {
    message: "Account ID is required",
  }),
  amount: z.number().min(1, {
    message: "Amount must be greater than 0",
  }),
});

const WithdrawDepositMoneyForm = ({
  type,
  setLeftColumnType,
  data,
  setData,
}: {
  type: "withdraw" | "deposit";
  setLeftColumnType?: (type: string) => void;
  data?: AccountEditPayload;
  setData?: (data: AccountEditPayload) => void;
}) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      accountId: "",
      amount: 0,
    },
  });

  useEffect(() => {
    if (data) {
      form.reset({
        accountId: data.accountNumber || "",
        amount: data.amount || 0,
      });
    }
  }, [data, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    await accountService.editAccount({
      accountNumber: values.accountId,
      amount: values.amount,
      transactionType: type,
    });
    setLeftColumnType && setLeftColumnType("default");
    setData && setData({} as AccountEditPayload);
    form.reset();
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
              name="accountId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account ID</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter Account ID" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Enter Amount"
                      {...field}
                      onChange={(e) => {
                        const value = e.target.value;
                        field.onChange(value === "" ? "" : parseFloat(value));
                      }}
                      value={field.value === 0 ? "" : field.value}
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
                setLeftColumnType && setLeftColumnType("default");
                setData && setData({} as AccountEditPayload);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="uppercase w-full"
              variant="default"
            >
              {type.charAt(0).toUpperCase() + type.slice(1)} Money
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default WithdrawDepositMoneyForm;
