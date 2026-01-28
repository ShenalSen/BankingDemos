import { type ReactNode } from "react";
import { Navbar } from "@/components/Navbar";
import { Toaster } from "react-hot-toast";

interface LayoutProps {
  children: ReactNode;
  name?: string;
  url?: string;
}

export default function AdminLayout({ children, name = "Admin", url = "/admin" }: LayoutProps) {
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col max-w-[1920px] mx-auto">
      {/* Navbar */}
      <Navbar type="admin" url={url} name={name} />
    <Toaster position="top-center" reverseOrder={false} />
    
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
