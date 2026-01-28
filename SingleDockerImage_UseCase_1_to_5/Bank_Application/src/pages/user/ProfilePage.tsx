import Layout from "@/layouts/Layout";
import DetailsCard from "@/components/DetailsCard";
import { User as UserIcon, Album } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import type { User as UserProps, Account as AccountProps } from "@/types";
import { userService } from "@/services/user.service";
import { accountService } from "@/services/account.service";

const ProfilePage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProps | null>(null);
  const [account, setAccount] = useState<AccountProps | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const userData = await userService.getUserProfile();
      const accountData = await accountService.getUserAccountByUserId();

      setUser(userData);
      setAccount(accountData);
    };
    fetchData();
  }, []);

  return (
    <Layout>
      <div className="w-full flex flex-col h-full min-h-screen">
        <div className="w-full bg-white h-16 shadow rounded-2xl flex justify-end items-center px-6 mb-6">
          <Button variant="outline" onClick={() => navigate("/user")}>
            Home
          </Button>
        </div>
        <div className="flex flex-col md:flex-row gap-8 w-full h-full">
          {/* User Details Card */}
          <DetailsCard
            icon={<UserIcon size={28} className="text-orange-500" />}
            title="User Details"
          >
            {!user ? (
              <div className="animate-pulse text-gray-400 py-4">
                Loading user details...
              </div>
            ) : (
              <>
                <Item label="First Name" value={user.firstName} />
                <Item label="Last Name" value={user.lastName} />
                <Item label="Email" value={user.email} />
                <Item label="Phone Number" value={user.mobile} />

                <div className="flex justify-between py-1 items-start">
                  <span className="font-medium w-36">Address</span>
                  <span className="text-gray-700 text-right block whitespace-pre-line max-w-xs">
                    {user.address || "-"}
                  </span>
                </div>
              </>
            )}
          </DetailsCard>

          {/* Account Details Card */}
          <DetailsCard
            icon={<Album size={28} className="text-orange-500" />}
            title="Account Details"
          >
            {!account ? (
              <div className="animate-pulse text-gray-400 py-4">
                Loading account details...
              </div>
            ) : (
              <>
                <Item label="Account Number" value={account.accountNumber} />
                <Item label="Account Type" value={account.accountType} />
                <Item label="Currency" value={account.currency} />
                <Item label="Balance" value={account.balance} />
                <Item label="Status" value={account.status} />
              </>
            )}
          </DetailsCard>
        </div>
      </div>
    </Layout>
  );
};

const Item = ({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) => {
  return (
    <div className="flex justify-between border-b border-dashed border-gray-300 py-1">
      <span className="font-medium w-36">{label}</span>
      <span className="text-gray-700 capitalize">{value || "-"}</span>
    </div>
  );
};

export default ProfilePage;
