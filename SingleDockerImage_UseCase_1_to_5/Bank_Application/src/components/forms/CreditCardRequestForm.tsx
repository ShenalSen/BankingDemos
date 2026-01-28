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
import type { CreditCardRequest } from "@/types";
import { useEffect } from "react";
import { requestService } from "@/services/request.service";

const formSchema = z.object({
  ssn: z.string().min(1, {
    message: "SSN is required",
  }),
  income: z.number().min(0, {
    message: "Annual Income must be a positive number",
  }),
  employeeStatus: z.enum(["Employed", "Unemployed", "Self-Employed"], {
    message: "Employee status is required",
  }),
  expectedCreditLimit: z.number().optional(),
});

const CreditCardRequestFrom = ({
  setLeftColumnType,
  data,
  setData,
  fetchData
}: {
  setLeftColumnType?: (type: string) => void;
  data?: CreditCardRequest;
  setData?: (data: CreditCardRequest) => void;
  fetchData?: () => void;
}) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ssn: "",
      income: 0,
      employeeStatus: "Employed",
      expectedCreditLimit: 0,
    },
  });

  useEffect(() => {
    if (data) {
      form.reset({
        ssn: data.social_security_number || "",
        income: data.annual_income || 0,
        employeeStatus: data.employment_status || "Employed",
        expectedCreditLimit: data.credit_limit || 0,
      });
    }
  }, [data, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log(values);

    await requestService.creditCardRequest({
      first_name: data?.first_name || "",
      last_name: data?.last_name || "",
      email: data?.email || "",
      phone: data?.phone || "",
      address: data?.address || "",
      credit_limit: values.expectedCreditLimit || 0,
      social_security_number: values.ssn,
      annual_income: values.income,
      employment_status: values.employeeStatus,
    })
      .then((response) => {
        console.log("Credit card request response:", response);
        setLeftColumnType && setLeftColumnType("");
        setData && setData({} as CreditCardRequest);
        fetchData && fetchData();
        form.reset();
      }).catch((error) => {
        console.error("Error submitting credit card request:", error);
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
              name="ssn"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>SSN Number</FormLabel>
                  <FormControl>
                    <Input placeholder="123-35-2345" {...field} />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-row-1 md:grid-cols-2 gap-2 md:items-start">
              <FormField
                control={form.control}
                name="income"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Annual Income (USD)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Enter Annual Income"
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(
                            value === "" ? "" : parseInt(value, 10)
                          );
                        }}
                        value={field.value}
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="expectedCreditLimit"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel> Expected Credit Limit (USD)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Enter Expected Credit Limit"
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(
                            value === "" ? "" : parseInt(value, 10)
                          );
                        }}
                        value={field.value}
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="employeeStatus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Employee Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select your status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Employed">Employed</SelectItem>
                      <SelectItem value="Unemployed">Unemployed</SelectItem>
                      <SelectItem value="Self-Employed">
                        Self-Employed
                      </SelectItem>
                    </SelectContent>
                  </Select>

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
                setData && setData({} as CreditCardRequest);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="uppercase w-full"
              variant="default"
            >
              Submit Request
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default CreditCardRequestFrom;
