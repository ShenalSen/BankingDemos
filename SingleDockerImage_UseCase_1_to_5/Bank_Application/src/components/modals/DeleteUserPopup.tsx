import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { User } from "@/types";
import { userService } from "@/services/user.service";

interface DeleteUserPopupProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  fetchData: () => void;
}

const DeleteUserPopup = ({ user, isOpen, onClose, fetchData }: DeleteUserPopupProps) => {
  if (!user) return null;

  const onConfirm = async () => {
    console.log(`User ${user.firstName + " " + user.lastName} deleted`);
    await userService.deleteUser(user.id!).then(() => {
      fetchData();
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm p-0 rounded-xl max-h-[80vh] lg:max-h-[90vh] overflow-y-auto">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle>Delete profile</DialogTitle>
        </DialogHeader>
        <div className="px-6 pb-6">
          <DialogDescription>
            Are you sure to delete user profile{" "}
            <span className="font-medium">
              {user.firstName + " " + user.lastName}
            </span>
            ?
          </DialogDescription>
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={onConfirm}>Confirm</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteUserPopup;
