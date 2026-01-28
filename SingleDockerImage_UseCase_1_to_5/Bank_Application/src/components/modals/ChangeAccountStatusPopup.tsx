import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Account } from "@/types";
import { accountService } from "@/services/account.service";

interface ChangeAccountStatusPopupProps {
  account: Account | null;
  isOpen: boolean;
  onClose: () => void;
  fetchData: () => void;
}
const ChangeAccountStatusPopup = ({
  account,
  isOpen,
  onClose,
  fetchData,
}: ChangeAccountStatusPopupProps) => {
  if (!account) return null;

  console.log("ChangeAccountStatusPopup", account);

  const onConfirm = async () => {
    // Handle the confirmation logic here, e.g., API call to change account status
    console.log(`Account ${account.accountNumber} status changed`);
    await accountService
      .editAccount({
        accountNumber: account.accountNumber,
        status: account.status === "active" ? "inactive" : "active",
      })
      .then(() => {
        fetchData();
      });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm p-0 rounded-xl max-h-[80vh] lg:max-h-[90vh] overflow-y-auto">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle>
            {account.status === "active"
              ? "Deactivate Account"
              : "Activate Account"}
          </DialogTitle>
        </DialogHeader>
        <div className="px-6 pb-6">
          <DialogDescription>
            Are you sure you want to{" "}
            {account.status === "active" ? "deactivate" : "activate"} the account{" "}
            <span className="font-medium">{account.accountNumber}</span>?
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

export default ChangeAccountStatusPopup;
