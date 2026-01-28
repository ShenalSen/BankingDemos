import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Account, AccountPayload } from "@/types";
import AddAccountForm from "@/components/forms/AddAccountForm";

interface EditAccountDetailsPopupProps {
  account: Account | null;
  isOpen: boolean;
  onClose: () => void;
  mode?: "add" | "edit";
  data?: AccountPayload;
  setData?: (data: AccountPayload) => void;
  fetchData: () => void;
}
const EditAccountDetailsPopup = ({
  account,
  isOpen,
  onClose,
  mode = "edit",
  data,
  setData,
  fetchData,
}: EditAccountDetailsPopupProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="max-w-md p-0 rounded-xl max-h-[80vh] lg:max-h-[90vh] overflow-y-auto"
        onInteractOutside={(event) => {
          if (
            event.target instanceof HTMLElement &&
            event.target.closest(".floating-card-root")
          ) {
            event.preventDefault();
          }
        }}
      >
        <DialogHeader className="px-6 pt-6">
          <DialogTitle>
            {mode === "edit" ? "Edit Account Details" : "Add New Account"}
          </DialogTitle>
          <DialogDescription>
            {mode === "edit"
              ? "Make changes to your account details here. Click save when you're done."
              : "Fill in the details to add a new account. Click save when you're ready."}
          </DialogDescription>
        </DialogHeader>
        <div className="px-6 pb-6">
          {/* Pass account prop to AddAccountForm for edit mode */}
          <AddAccountForm
            account={account ?? undefined}
            mode={mode}
            onClose={onClose}
            isModal={true}
            data={data}
            setData={setData}
            fetchData={fetchData}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditAccountDetailsPopup;
