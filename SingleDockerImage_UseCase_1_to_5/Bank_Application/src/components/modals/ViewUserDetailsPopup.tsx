import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { User } from "@/types";

interface ViewUserDetailsPopupProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
}

const ViewUserDetailsPopup = ({
  user,
  isOpen,
  onClose,
}: ViewUserDetailsPopupProps) => {
  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[80vh] lg:max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>User Details</DialogTitle>
          <DialogDescription>
            View the details of the selected user.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 mt-2">
          <div>
            <div className="text-xs text-gray-500">Username</div>
            <div className="text-base font-medium">{user.username}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Name</div>
            <div className="text-base font-medium">
              {user.firstName + " " + user.lastName}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Email</div>
            <div className="text-base font-medium">{user.email}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Mobile Number</div>
            <div className="text-base font-medium">{user.mobile}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Address</div>
            <div className="text-base font-medium">{user.address}</div>
          </div>
          {/* Add more fields as needed */}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewUserDetailsPopup;
