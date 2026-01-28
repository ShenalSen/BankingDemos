import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
} from "@/components/ui/select";
import { useState, useEffect } from "react";

type Status = "PENDING" | "APPROVED" | "REJECTED";

interface CreditCardApprovePopupProps {
    applicationId: string;
    isOpen: boolean;
    onClose: () => void;
    fetchData: () => void;
    status: Status;
}

const statusOptions = [
    { label: "Approved", value: "APPROVED" },
    { label: "REJECTED", value: "REJECTED" },
];

const CreditCardApprovePopup = ({
    applicationId,
    isOpen,
    onClose,
    fetchData,
    status,
}: CreditCardApprovePopupProps) => {
    const [selectedStatus, setSelectedStatus] = useState<"APPROVED" | "REJECTED" | "">(status === "PENDING" ? "" : status);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setSelectedStatus(status === "PENDING" ? "" : status);
    }, [status, isOpen]);

    const handleChange = (value: "APPROVED" | "REJECTED") => {
        setSelectedStatus(value);
    };

    const handleConfirm = async () => {
        if (!selectedStatus) return;
        setLoading(true);
        await fetchData();
        setLoading(false);
        onClose();
    };

    // Select is only enabled if status is inapproval
    const selectDisabled = status !== "PENDING";
    // Confirm is only enabled if user made a selection
    const confirmDisabled = !selectedStatus || selectDisabled || loading;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-sm p-0 rounded-xl max-h-[80vh] overflow-y-auto">
                <DialogHeader className="px-6 pt-6">
                    <DialogTitle>Credit Card Approval ${applicationId}</DialogTitle>
                </DialogHeader>
                <div className="px-6 pb-6">
                    <Select
                        value={
                            status === "PENDING"
                                ? selectedStatus
                                : status 
                        }
                        onValueChange={handleChange}
                        disabled={selectDisabled}
                    >
                        <SelectTrigger className="w-full mt-2">
                            <SelectValue
                                placeholder={status === "PENDING" ? "Select status" : status}
                            />
                        </SelectTrigger>
                        <SelectContent>
                            {status === "PENDING" &&
                                statusOptions.map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </SelectItem>
                                ))}
                            {status !== "PENDING" && (
                                <SelectItem value={status}>{status}</SelectItem>
                            )}
                        </SelectContent>
                    </Select>

                    <div className="flex justify-end gap-2 mt-8">
                        <Button variant="outline" onClick={onClose} disabled={loading}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleConfirm}
                            disabled={confirmDisabled}
                            className="bg-orange-500 hover:bg-orange-600 text-white"
                        >
                            Confirm
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default CreditCardApprovePopup;
