import { CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import StatusBadge from "@/components/StatusBadge";
import { useNavigate } from "react-router-dom";

type StatusType = "APPROVED" | "REJECTED" | "PENDING";

const statuses: { name: string; status: StatusType; phone: string }[] = [
  { name: "John Doe", status: "PENDING", phone: "008654123456" },
  { name: "John Doe", status: "PENDING", phone: "008654123456" },
  { name: "John Doe", status: "APPROVED", phone: "008654123456" },
  { name: "John Doe", status: "REJECTED", phone: "008654123456" },
];

const CreditCardApprovalCard = () => {
  const navigate = useNavigate();
  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2 pb-0">
        <div className="bg-orange-100 p-3 rounded-full">
          <CreditCard className="text-orange-400" size={24} />
        </div>
        <CardTitle className="text-lg">Credit Card Approval</CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="flex flex-col gap-2 mt-2">
          {statuses.map((row, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between py-2 border-b last:border-b-0"
            >
              <span>{row.name}</span>
              <span>
                <StatusBadge status={row.status} />
              </span>
              <span>{row.phone}</span>
            </div>
          ))}
        </div>
      </CardContent>
      <div className="p-4 pt-0 flex justify-end">
        <Button onClick={
          () => navigate("/admin/credit-card-requests")
        }>Manage Credit Card Approval</Button>
      </div>
    </Card>
  );
};

export default CreditCardApprovalCard;
