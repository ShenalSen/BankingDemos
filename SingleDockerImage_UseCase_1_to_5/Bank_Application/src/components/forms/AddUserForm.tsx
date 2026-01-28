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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import type { User } from "@/types";
import { useEffect } from "react";
import { userService } from "@/services/user.service";

const formSchema = z.object({
  username: z.string().min(1, {
    message: "Username is required",
  }),
  firstName: z.string().min(1, {
    message: "First name is required",
  }),
  lastName: z.string().min(1, {
    message: "Last name is required",
  }),
  email: z.string().email("Invalid email address"),
  mobile: z.string().min(1, {
    message: "Phone number is required",
  }),
  address: z.string().min(1, {
    message: "Address is required",
  }),
  role: z.enum(["bank_user_role", "bank_admin_role", "bank_manager_role", "bank_teller_role"], {
    message: "Role is required",
  }),
  password: z.string().min(6, {
    message: "Password must be at least 6 characters",
  }),
  confirmPassword: z.string().min(6, {
    message: "Confirm password must be at least 6 characters",
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

const AddUserForm = ({
  setLeftColumnType,
  mode = "add",
  user,
  onClose,
  isModal = false,
  data,
  setData,
  fetchData,
}: {
  setLeftColumnType?: (type: string) => void;
  mode?: "add" | "edit";
  user?: User;
  onClose?: () => void;
  isModal?: boolean;
  data?: User;
  setData?: (data: User) => void;
  fetchData?: () => void;
}) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: user?.username || "",
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      mobile: user?.mobile || "",
      address: user?.address || "",
      role: user?.apimRole || "bank_user_role",
      password: user?.password || "",
      confirmPassword: user?.password || "",
    },
  });

  useEffect(() => {
    if (data) {
      form.reset({
        username: data.username || "",
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        email: data.email || "",
        mobile: data.mobile || "",
        address: data.address || "",
        role: data.apimRole || "bank_user_role",
        password: data.password || "",
        confirmPassword: data.password || "",
      });
    }
  }, [data, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log("Add User Form Submitted with values: ", values);
    if (mode === "edit" && user) {
      // check same as previous values
      if (
        user.firstName === values.firstName &&
        user.lastName === values.lastName &&
        user.email === values.email &&
        user.mobile === values.mobile &&
        user.address === values.address
      ) {
        return;
      }
      await userService
        .updateUser({
          id: user.id || "",
          email: values.email,
          mobile: values.mobile,
          address: values.address,
        })
        .then(() => {
          fetchData && fetchData();
        });
    } else {
      await userService
        .addUser({
          username: values.username,
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          mobile: values.mobile,
          address: values.address,
          apimRole: values.role,
          password: values.password,
        })
        .then(() => {
          fetchData && fetchData();
        });
    }
    form.reset();
    if (isModal && onClose) {
      onClose();
    } else {
      setLeftColumnType && setLeftColumnType("default");
    }
    setData && setData({} as User);
  }

  return (
    <div className="w-full h-full" id="add-user-form">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col justify-between h-full"
        >
          <div className="flex flex-col gap-3">
            <div className="grid grid-row-1 md:grid-cols-2 gap-2 md:items-start">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Username"
                        {...field}
                        disabled={mode === "edit" && !!user}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full" disabled={mode === "edit" && !!user}>
                          <SelectValue placeholder="Select Role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="bank_user_role">Customer</SelectItem>
                        <SelectItem value="bank_admin_role">Admin</SelectItem>
                        <SelectItem value="bank_manager_role">Manager</SelectItem>
                        <SelectItem value="bank_teller_role">Teller</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-row-1 md:grid-cols-2 gap-2 md:items-start">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="First Name"
                        {...field}
                        disabled={mode === "edit" && !!user}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Last Name"
                        {...field}
                        disabled={mode === "edit" && !!user}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-row-1 md:grid-cols-2 gap-2 md:items-start">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="Email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="mobile"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="Phone Number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Input placeholder="Address" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-row-1 md:grid-cols-2 gap-2 md:items-start">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Password" {...field} disabled={mode === "edit" && !!user} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Confirm Password" {...field} disabled={mode === "edit" && !!user} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
          <div className="mt-4 grid grid-col-1 md:grid-cols-2 gap-2">
            <Button
              type="button"
              className="w-full"
              variant="outline"
              onClick={() => {
                form.reset();
                setLeftColumnType && setLeftColumnType("default");
                setData && setData({} as User);
                if (isModal && onClose) {
                  onClose();
                }
              }}
            >
              Cancel
            </Button>
            <Button type="submit" className="w-full" variant="default">
              {mode === "edit" ? "Update User" : "Add User"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default AddUserForm;
