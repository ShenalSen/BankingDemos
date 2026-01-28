import { Menu } from "lucide-react";
import logoImg from "@/assets/logo.png";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNavigate } from "react-router-dom";
import authService from "@/services/auth.service";

interface NavbarProps {
  url?: string;
  type?: "user" | "admin";
  name?: string;
}

const Navbar = ({ url = "/user", type = "user", name = "User" }: NavbarProps) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await authService.logout();
  };

  return (
    <section className="py-4 px-2 md:px-6 lg:px-10 bg-white shadow-[0_2px_6px_0_rgba(0,0,0,0.12)]">
      <div className="w-full">
        {/* Desktop Menu */}
        <nav className="hidden justify-between lg:flex">
          <div className="flex items-center gap-6">
            {/* Logo */}
            <a href={url} className="flex items-center gap-2">
              <img src={logoImg} className="max-h-8" alt="logo" />
            </a>
          </div>
          <div className="flex gap-4 justify-center items-center">
            <div className="text-xl font-semibold text-gray-800">
              {type === "admin" ? name : "Hi 👋"}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger className="!p-0 !m-0 !bg-transparent !border-none !shadow-none !rounded-none !text-inherit !font-normal !focus:outline-none !focus:ring-0 !transition-none !cursor-pointer">
                <Avatar>
                  <AvatarImage src="https://github.com/shadcn.png" />
                  <AvatarFallback>CN</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>
                  {type === "admin" ? name : "John Doe"}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {type === "admin" ? (
                  ""
                ) : (
                  <DropdownMenuItem onClick={() => navigate("/user/profile")}>
                    Profile
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={handleLogout}>
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </nav>

        {/* Mobile Menu */}
        <div className="block lg:hidden w-full">
          <div className="flex items-center justify-between w-full">
            {/* Logo */}
            <a href={url} className="flex items-center gap-2">
              <img src={logoImg} className="max-h-8" alt="logo" />
            </a>
            <div className="flex flex-row gap-3 items-center">
              <h2 className="text-lg font-semibold">
                {name !== "User" && name}
              </h2>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Menu className="size-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent className="overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>
                      <a href={url} className="flex items-center gap-2">
                        <img src={logoImg} className="max-h-8" alt="logo" />
                      </a>
                    </SheetTitle>
                  </SheetHeader>
                  <div className="flex flex-col gap-6 p-4">
                    <div className="flex flex-col gap-3">
                      {type === "admin" ? (
                        <div className="text-xl font-semibold text-gray-800">
                          {name}
                        </div>
                      ) : (
                        <div className="text-xl font-semibold text-gray-800">
                          Hi, John 👋
                        </div>
                      )}
                      {type === "admin" ? (
                        ""
                      ) : (
                        <Button onClick={() => navigate("/user/profile")}>
                          Profile
                        </Button>
                      )}

                      <Button onClick={handleLogout}>Logout</Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export { Navbar };
