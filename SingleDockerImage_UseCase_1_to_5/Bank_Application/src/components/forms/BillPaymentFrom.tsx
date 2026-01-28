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
  SelectItem,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { accountService } from "@/services/account.service";
import type { BillPayment, BillPaymentResponse } from "@/types";
import { useEffect } from "react";

const formSchema = z.object({
  cardNumber: z.string().min(1, {
    message: "Card number is required",
  }),
  expiryDate: z
    .string()
    .min(1, { message: "Expiry date is required" })
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, {
      message: "Invalid expiry date (MM/YY)",
    })
    .refine(
      (value) => {
        // Extract month and year
        const [month, year] = value.split("/");
        if (!month || !year) return false;

        // Parse to integers
        const inputMonth = parseInt(month, 10);
        const inputYear = 2000 + parseInt(year, 10); // Assuming 20YY

        // Get current month and year
        const now = new Date();
        const currMonth = now.getMonth() + 1; // JS months are 0-based
        const currYear = now.getFullYear();

        // Expiry should be this month or in the future
        return (
          inputYear > currYear ||
          (inputYear === currYear && inputMonth >= currMonth)
        );
      },
      { message: "Expiry date cannot be in the past" }
    ),
  cvv: z
    .string()
    .min(1, {
      message: "CVV is required",
    })
    .regex(/^\d{3}$/, {
      message: "CVV must be 3",
    }),
  merchantId: z.string().min(1, {
    message: "Merchant ID is required",
  }),
  merchantName: z.string().min(1, {
    message: "Merchant name is required",
  }),
  accountType: z.enum(["savings", "checking", "credit"], {
    message: "Account type is required",
  }),
  currency: z.enum(["USD", "EUR", "GBP", "LKR"], {
    message: "Currency is required",
  }),
  amount: z.number().min(1, {
    message: "Amount must be greater than 0",
  }),
});

const BillPaymentForm = ({
  onclose,
  data,
  setData,
  fetchRecentTransactions,
}: {
  onclose: () => void;
  data?: BillPayment;
  setData?: (data: BillPayment) => void;
  fetchRecentTransactions?: () => void;
}) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cardNumber: "",
      expiryDate: "",
      cvv: "",
      merchantId: "",
      merchantName: "",
      accountType: "savings",
      currency: "USD",
      amount: 100,
    },
  });

  useEffect(() => {
    if (data) {
      form.reset({
        cardNumber: data.creditCard?.number || "",
        expiryDate: data.creditCard?.expirationDate || "",
        cvv: data.creditCard?.cvv || "",
        merchantId: data.merchantId || "",
        merchantName: data.merchantName || "",
        amount: data.amount || 0,
        currency: data.currency || "USD",
        accountType: data.accountType || "savings",
      });
    }
  }, [data, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const user = JSON.parse(sessionStorage.getItem("user") || "{}");
    if (!user || !user.accountId) {
      console.error("User not found or account ID is missing.");
      return;
    }

    let reseponse: BillPaymentResponse | undefined = undefined;
    await accountService
      .billPayment({
        creditCard: {
          // remove spaces from card number
          number: values.cardNumber.replace(/\s/g, "-"),
          expirationDate: values.expiryDate,
          cvv: values.cvv,
        },
        amount: values.amount,
        currency: values.currency,
        merchantId: values.merchantId,
        merchantName: values.merchantName,
        timestamp: new Date().toISOString(),
        orderReference: `BP-${Date.now()}`,
        description: `${data?.description} Bill Payment`,
      })
      .then((response) => {
        reseponse = response;
        onclose();
        form.reset();
        fetchRecentTransactions && fetchRecentTransactions();
        setData && setData({} as BillPayment);
      })
      .catch((error) => {
        console.error("Error during bill payment:", error);
      });

    if (reseponse) {
      console.log("Bill Payment Response: ", reseponse);
    }
  }

  return (
    <div className="w-full">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2">
          <div className="flex items-center mb-4">
            <p className="text-lg font-bold mr-3 whitespace-nowrap">
              Card Details
            </p>
            <div className="flex-1 h-1 bg-gray-200 rounded-full" />
          </div>
          <FormField
            control={form.control}
            name="cardNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Card Number</FormLabel>
                <FormControl>
                  <Input
                    placeholder="1234 5678 9012 3456"
                    {...field}
                    onChange={(e) => {
                      let v = e.target.value.replace(/\D/g, "");
                      v = v.replace(/(.{4})/g, "$1 ").trim();
                      field.onChange(v);
                    }}
                    maxLength={19}
                    value={field.value || ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-row-1 md:grid-cols-2 gap-2 md:items-start">
            <FormField
              control={form.control}
              name="expiryDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Expiry Date</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="MM/YY"
                      {...field}
                      value={field.value || ""}
                      maxLength={5}
                      onChange={(e) => {
                        let value = e.target.value.replace(/\D/g, ""); // Only digits
                        if (value.length > 2) {
                          value = value.slice(0, 2) + "/" + value.slice(2, 4);
                        }
                        field.onChange(value.slice(0, 5));
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="cvv"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>CVV</FormLabel>
                  <FormControl>
                    <Input placeholder="111" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="flex items-center mb-4">
            <p className="text-lg font-bold mr-3 whitespace-nowrap">
              Payment Details
            </p>
            <div className="flex-1 h-1 bg-gray-200 rounded-full" />
          </div>
          <div className="grid grid-row-1 md:grid-cols-2 gap-2 md:items-start">
            <FormField
              control={form.control}
              name="merchantId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Merchant ID</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter Merchant ID" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="merchantName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Merchant Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter Merchant Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-row-1 md:grid-cols-2 gap-2 md:items-start">
            <FormField
              control={form.control}
              name="accountType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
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
                  <Select onValueChange={field.onChange} value={field.value}>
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
          </div>
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amount</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="Enter amount"
                    className="w-1/2"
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

          <div className="mt-4 grid grid-col-1 md:grid-cols-2 gap-2">
            <Button
              type="button"
              className="uppercase w-full mb-2"
              variant="outline"
              onClick={() => {
                form.reset();
                onclose();
                setData && setData({} as BillPayment);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="uppercase w-full"
              variant="default"
            >
              Pay
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default BillPaymentForm;
