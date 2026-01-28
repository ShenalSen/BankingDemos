import { Badge } from "@/components/ui/badge";

const statusColor = (status: string) => {
  switch (status) {
    case "APPROVED":
      return "bg-green-200 text-green-700";
    case "REJECTED":
      return "bg-red-200 text-red-700";
    case "PENDING":
      return "bg-yellow-200 text-yellow-700";
    default:
      return "bg-gray-200 text-gray-700";
  }
};



const StatusBadge = ({
  status,
}: {
  status: "APPROVED" | "REJECTED" | "PENDING";
}) => {
  return (
    <Badge
      variant="outline"
      className={`px-3 py-1 rounded-full font-medium text-xs ${statusColor(
        status
      )}`}
    >
      {status}
    </Badge>
  );
};

export default StatusBadge;

