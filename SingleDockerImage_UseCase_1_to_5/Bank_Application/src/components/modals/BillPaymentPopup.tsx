import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import BillPaymentForm from "@/components/forms/BillPaymentFrom";
import type { BillPayment } from "@/types";

const BillPaymentPopup = ({
  isOpen,
  onClose,
  selectedValue,
  data,
  setData,
  fetchRecentTransactions
}: {
  isOpen: boolean;
  onClose: () => void;
  selectedValue: string;
  data?: BillPayment;
  setData?: (data: BillPayment) => void;
  fetchRecentTransactions?: () => void;
}) => {
  if (data) {
    data = { ...data, description: selectedValue };
  }
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="max-h-[80vh] lg:max-h-[90vh] overflow-y-auto"
        onInteractOutside={(event) => {
          if (
            event.target instanceof HTMLElement &&
            event.target.closest(".floating-card-root")
          ) {
            event.preventDefault();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle className="capitalize">
            Bill Payment - {selectedValue}
          </DialogTitle>
          <DialogDescription>
            Make your bill payment using a credit card here. Review the details
            and confirm when you're ready.
          </DialogDescription>
        </DialogHeader>
        <BillPaymentForm
          onclose={onClose}
          data={data}
          setData={setData}
          fetchRecentTransactions={fetchRecentTransactions}
        />
      </DialogContent>
    </Dialog>
  );
};

export default BillPaymentPopup;
