import React from "react";

interface ActionButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}

const ActionButton: React.FC<ActionButtonProps> = ({
  icon,
  label,
  onClick,
}) => (
  <div className="flex flex-col items-center gap-3 cursor-pointer" onClick={onClick}>
    <div className="rounded-full bg-orange-50 p-4 text-orange-500 hover:bg-orange-100 transition">
      {icon}
    </div>
    <span className="text-xs font-medium mt-1 uppercase group-hover:bg-orange-100">{label}</span>
  </div>
);

export default ActionButton;
