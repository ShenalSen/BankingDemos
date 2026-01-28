import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import LeftCardTemplate from "@/components/cards/LeftCardTemplate";
import { useEffect, useState } from "react";
import type { User } from "@/types";
import { userService } from "@/services/user.service";

const UserSkeleton = () => (
  <div className="flex items-center justify-between py-2 border-b last:border-0">
    <Skeleton className="h-4 w-20 rounded" />
    <Skeleton className="h-4 w-32 rounded" />
    <Skeleton className="h-4 w-16 rounded" />
  </div>
);

const RecentUsersCard = ({
  setLeftColumnType,
}: {
  setLeftColumnType: (type: string) => void;
}) => {
  const navigate = useNavigate();

  const [users, setUsers] = useState<User[]>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    userService
      .getAllUsers()
      .then((data) => {
        setUsers(data.slice(0, 8));
        setLoading(false);
      })
      .catch(() => {
        setUsers([]);
        setError(true);
        setLoading(false);
      });
  }, [setLeftColumnType]);

  const handleClick = (leftColumnType: string) => {
    setLeftColumnType(leftColumnType);
    if (window.innerWidth < 768) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <LeftCardTemplate
      icon={<Users size={20} />}
      title="Recent Customers"
      cardContent={
        <div className="h-full flex flex-col justify-between">
          <div className="max-w-full overflow-x-auto">
            <div className="flex flex-col min-w-[480px]">
              {loading ? (
                // Show 4 skeleton rows
                Array.from({ length: 10 }).map((_, i) => <UserSkeleton key={i} />)
              ) : error || !users?.length ? (
                <div className="text-muted-foreground text-center py-6">
                  No recent customer
                </div>
              ) : (
                users.map((user, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between py-2 text-[15px] border-b last:border-0"
                  >
                    <span>{user.firstName + " " + user.lastName}</span>
                    <span>{user.email}</span>
                    <span>{user.mobile}</span>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-2">
            <Button
              type="button"
              className="w-full"
              variant="outline"
              onClick={() => navigate("/admin/users")}
              disabled={loading}
            >
              Manage All Customers
            </Button>
            <Button
              className="w-full"
              onClick={() => handleClick("addUser")}
              disabled={loading}
            >
              Add New Customer
            </Button>
          </div>
        </div>
      }
    />
  );
};

export default RecentUsersCard;
