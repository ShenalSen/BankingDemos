import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface MoneyActionCardProps {
  title: string;
  icon: React.ReactNode;
  cardContent: React.ReactNode;
  id?: string;
}

const LeftCardTemplate = ({
  title,
  icon,
  cardContent,
  id = "left-card-template",
}: MoneyActionCardProps) => {
  return (
    <Card className="w-full min-h-[500px] lg:w-[560px] 2xl:w-[680px] flex-shrink-0" id={id}>
      <CardHeader className="flex flex-row items-center gap-4">
        <Button
          size="icon"
          variant="ghost"
          className="rounded-full bg-orange-100 text-orange-400"
        >
          {icon}
        </Button>
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-full">{cardContent}</CardContent>
    </Card>
  );
};

export default LeftCardTemplate;
