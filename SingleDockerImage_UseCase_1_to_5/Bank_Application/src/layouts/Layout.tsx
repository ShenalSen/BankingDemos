import { type ReactNode } from "react";
import { Navbar } from "@/components/Navbar";
import {Toaster} from "react-hot-toast";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col max-w-[1920px] mx-auto">
      {/* Navbar */}
      <Navbar type="user" />
      <Toaster position="top-center" reverseOrder={false} />
      
      {/* Main content */}
      <main className="flex-1 flex flex-col p-6">{children}</main>
    </div>
  );
}
