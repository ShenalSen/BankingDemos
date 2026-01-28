import { Card, CardContent } from "@/components/ui/card";
import React from "react";

interface DetailsCardProps {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}

const DetailsCard = ({ icon, title, children }: DetailsCardProps) => {
  return (
    <Card className="w-full shadow-md rounded-2xl">
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-6">
          <span className="rounded-full bg-orange-100 p-2">{icon}</span>
          <span className="font-semibold text-lg">{title}</span>
        </div>
        <div className="space-y-2">{children}</div>
      </CardContent>
    </Card>
  );
};

export default DetailsCard;
