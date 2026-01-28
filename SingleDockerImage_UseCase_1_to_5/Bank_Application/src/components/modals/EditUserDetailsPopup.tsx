import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { User } from "@/types";
import AddUserForm from "@/components/forms/AddUserForm";

interface EditUserDetailsPopupProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  mode?: "add" | "edit";
  data?: User;
  setData?: (data: User) => void;
  fetchData: () => void;
}

const EditUserDetailsPopup = ({
  user,
  isOpen,
  onClose,
  mode = "edit",
  data,
  setData,
  fetchData
}: EditUserDetailsPopupProps) => {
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
            {mode === "edit" ? "Edit User Details" : "Add New User"}
          </DialogTitle>
          <DialogDescription>
            {mode === "edit"
              ? "Make changes to your profile here. Click save when you're done."
              : "Fill in the details to add a new user. Click save when you're ready."}
          </DialogDescription>
        </DialogHeader>
        <div className="px-6 pb-6">
          {/* Pass user prop to AddUserForm for edit mode */}
          <AddUserForm
            user={user ?? undefined}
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

export default EditUserDetailsPopup;
