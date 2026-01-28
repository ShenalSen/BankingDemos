import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Account } from "@/types";

interface ViewAccountDetailsPopupProps {
  account: Account | null;
  isOpen: boolean;
  onClose: () => void;
}

const ViewAccountDetailsPopup = ({
  account,
  isOpen,
  onClose,
}: ViewAccountDetailsPopupProps) => {
  if (!account) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[80vh] lg:max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Account Details</DialogTitle>
          <DialogDescription>
            View the details of the selected account.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 mt-2">
          <div>
            <div className="text-xs text-gray-500">Account Type</div>
            <div className="text-base font-medium">{account.accountType}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Currency</div>
            <div className="text-base font-medium">{account.currency}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Account Number</div>
            <div className="text-base font-medium">{account.accountNumber}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Balance</div>
            <div className="text-base font-medium">
              {account.balance.toLocaleString("en-US", {
                style: "currency",
                currency: account.currency,
              })}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Status</div>
            <div className="text-base font-medium">
              {
                account.status === "active" ? "Active" : "Inactive"
              }
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
export default ViewAccountDetailsPopup;
