import LoginForm from "@/components/forms/LoginForm";
import LoginPageImg from "@/assets/loginpage.svg";
import { Toaster } from "react-hot-toast";
import FloatingCard from "@/components/cards/floating_card/FloatingCard";
import { useState } from "react";
import { SAMPLE_USERS } from "@/consts";
// import LoginButton from "@/components/LoginButton";

const LoginPage = () => {
  const [user, setUser] = useState<{ username: string; password: string } | null>(
    null
  );
  const handleClick = (user: { username: string; password: string }) => () => {
    console.log("Sample user clicked:", user);
    setUser(user);
  };
  return (
    <div className="flex flex-row gap-4 h-screen w-screen items-center justify-center bg-slate-100 p-4">
      <div className="hidden md:flex">
        <img
          src={LoginPageImg}
          alt="Login Page Illustration"
          className="w-96 h-96"
        />
      </div>
      <div className="flex bg-white shadow-lg rounded-lg px-8 py-6 w-96 h-fit relative">
        <div className="absolute -top-24 right-10 block md:hidden">
          <img
            src={LoginPageImg}
            alt="Login Page Illustration"
            className="w-36 h-36"
          />
        </div>
        <LoginForm user={user} />
        {/* <LoginButton /> */}
      </div>
      <FloatingCard isVisible={true}>
        <div className="font-semibold mb-2 text-gray-700">
          Sample Credentials
        </div>
        <ul className="space-y-3">
          {SAMPLE_USERS.map((user) => (
            <li
              key={user.role}
              className="group flex items-start gap-3 rounded-2xl shadow-sm border border-gray-200 bg-white px-4 py-3 cursor-pointer transition-all hover:shadow-lg hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-blue-400"
              tabIndex={0}
              onClick={handleClick({
                username: user.username,
                password: user.password,
              })}
            >
              <span className="flex w-8 h-8 rounded-full bg-gray-100 text-gray-500 font-bold items-center justify-center text-lg mt-1 transition group-hover:bg-blue-100 group-hover:text-blue-600">
                {user.role === "Admin" ? "A" : "U"}
              </span>
              <div className="flex flex-col justify-center">
                <div className="font-semibold text-base text-gray-800">
                  {user.role}
                </div>
                <div className="text-xs text-gray-500">
                  Email: <span className="font-mono">{user.username}</span>
                </div>
                <div className="text-xs text-gray-500">
                  Password: <span className="font-mono">{user.password}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </FloatingCard>
      <Toaster position="top-center" reverseOrder={false} />
    </div>
  );
};

export default LoginPage;