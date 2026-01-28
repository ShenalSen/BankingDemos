import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useEffect } from "react";
import authService from "@/services/auth.service";
import { userService } from "@/services/user.service";
// import { transactionService } from "@/services/transactions.service";
// import { SAMPLE_USERS } from "@/consts";

const formSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const LoginForm = ({
  user,
}: {
  user?: { username: string; password: string } | null;
}) => {
  const navigate = useNavigate();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: user?.username || "",
      password: user?.password || "",
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        username: user.username || "",
        password: user.password || "",
      });
    }
  }, [user, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log("Login Form Submitted with values:", values);


    // Check if the user is an admin or a regular user
    // if (
    //   values.username === SAMPLE_USERS[1].username &&
    //   values.password === SAMPLE_USERS[1].password
    // ) {
    //   await authService.login(values.username, values.password).then(() => {
    //     toast.success("Admin logged in successfully");
    //     sessionStorage.setItem(
    //       "user",
    //       JSON.stringify({
    //         id: "1234567890",
    //         role: "admin",
    //         accountId: "43c51b6b-1",
    //       })
    //     );
    //     navigate("/admin");
    //   });
    // } else if (
    //   values.username === SAMPLE_USERS[0].username &&
    //   values.password === SAMPLE_USERS[0].password
    // ) {
    //   await authService.login(values.username, values.password).then(() => {
    //     toast.success("User logged in successfully");
    //     sessionStorage.setItem(
    //       "user",
    //       JSON.stringify({
    //         id: "1234567890",
    //         role: "user",
    //         accountId: "43c51b6b-1",
    //       })
    //     );
    //     navigate("/user");
    //   });
    // } else {
    //   toast.error("Invalid username or password");
    //   form.reset();
    // }

    await authService.login(values.username, values.password)
      .then(async (decodedToken) => {
        console.log("Login successful");
        toast.success("Logged in successfully");

        if (decodedToken && decodedToken.role) {
          if (decodedToken.role.includes("bank_admin_role")) {
            sessionStorage.setItem(
              "user",
              JSON.stringify({
                role: "admin",
                username: decodedToken.username,
              })
            );
            navigate("/admin");
          } else if (decodedToken.role.includes("bank_user_role")) {
            sessionStorage.setItem(
              "user",
              JSON.stringify({
                id: "",
                role: "user",
                username: decodedToken.username,
                accountId: ""
              })
            );
            await userService.getuserProfileByUsername(decodedToken.username)
            navigate("/user");
          } else if (decodedToken.role.includes("bank_manager_role")) {
            sessionStorage.setItem(
              "user",
              JSON.stringify({
                role: "manager",
                username: decodedToken.username,
              })
            );
            navigate("/manager");
          } else if (decodedToken.role.includes("bank_teller_role")) {
            sessionStorage.setItem(
              "user",
              JSON.stringify({
                role: "teller",
                username: decodedToken.username,
              })
            );
            navigate("/teller");
          }
        }
      })
      .catch((error) => {
        console.error("Login failed:", error);
        toast.error("Invalid username or password");
        form.reset();
      });
  }

  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold mb-6">Login</h2>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input placeholder="Enter your username" {...field} />
                </FormControl>
                <FormDescription>
                  Please enter your username address.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="••••••" {...field} />
                </FormControl>
                <FormDescription>Please enter your password.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="uppercase w-full" variant="default">
            Login
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default LoginForm;
