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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Account, AccountPayload } from "@/types";
import { useEffect } from "react";
import { accountService } from "@/services/account.service";

const formSchema = z.object({
  username: z.string().min(1, {
    message: "Username is required",
  }),
  accountType: z.enum(["savings", "checking", "credit"], {
    message: "Account type is required",
  }),
  currency: z.enum(["USD", "EUR", "GBP", "LKR"], {
    message: "Currency is required",
  }),
  initialDeposit: z.number().min(0, {
    message: "Initial deposit must be a positive number",
  }),
});

const AddAccountForm = ({
  setLeftColumnType,
  mode = "add",
  account,
  onClose,
  isModal = false,
  data,
  setData,
  fetchData,
}: {
  setLeftColumnType?: (type: string) => void;
  mode?: "add" | "edit";
  account?: Account;
  onClose?: () => void;
  isModal?: boolean;
  data?: AccountPayload;
  setData?: (data: AccountPayload) => void;
  fetchData?: () => void;
}) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: account?.userId || "",
      accountType: account?.accountType || "savings",
      currency: account?.currency || "USD",
      initialDeposit: account?.balance || 0,
    },
  });

  useEffect(() => {
    if (data) {
      console.log("Data received in AddAccountForm: ", data);
      form.reset({
        username: data.username || "",
        accountType: data.accountType || "savings",
        currency: data.currency || "USD",
        initialDeposit: data.initialDeposit || 0,
      });
    }
  }, [data, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log("Add Account Form Submitted with values: ", values);
    if (mode === "edit" && account) {
      await accountService.editAccount({
        accountNumber: account.accountNumber,
        accountType: values.accountType
      })
    } else {
      await accountService.addAccount({
        username: values.username,
        accountType: values.accountType,
        currency: values.currency,
        initialDeposit: values.initialDeposit,
      })
    }
    fetchData && fetchData();
    form.reset();
    if (isModal && onClose) {
      onClose();
    } else {
      setLeftColumnType && setLeftColumnType("default");
    }
    setData && setData({} as AccountPayload);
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
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>User ID</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Username"
                      {...field}
                      disabled={mode === "edit"}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="accountType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Type</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select Account Type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="savings">Savings</SelectItem>
                      <SelectItem value="checking">Checking</SelectItem>
                      <SelectItem value="credit">Credit</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="currency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Currency</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={mode === "edit"}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                      <SelectItem value="GBP">GBP</SelectItem>
                      <SelectItem value="LKR">LKR</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="initialDeposit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Initial Deposit</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Initial Deposit"
                      {...field}
                      onChange={(e) => {
                        const value = e.target.value;
                        field.onChange(value === "" ? "" : parseFloat(value));
                      }}
                      value={field.value === 0 ? "" : field.value}
                      disabled={mode === "edit" && !!account}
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
              className="w-full"
              variant="outline"
              onClick={() => {
                form.reset();
                setData && setData({} as AccountPayload);
                setLeftColumnType && setLeftColumnType("default");
                if (isModal && onClose) {
                  onClose();
                }
              }}
            >
              Cancel
            </Button>
            <Button type="submit" className="w-full" variant="default">
              {mode === "edit" ? "Update Account" : "Add Account"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default AddAccountForm;
