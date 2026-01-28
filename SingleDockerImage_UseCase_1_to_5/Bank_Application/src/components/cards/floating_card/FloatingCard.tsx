import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const FloatingCard = ({
  children,
  isVisible = false,
}: {
  children?: React.ReactNode;
  isVisible?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);



  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        cardRef.current &&
        !cardRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  if (isVisible === false) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[10000] flex flex-col items-end gap-2 pointer-events-auto floating-card-root">
      {/* Panel */}
      {open && (
        <div
          ref={cardRef}
          className="w-80 max-w-xs bg-white border rounded-2xl shadow-xl mb-2 p-4 animate-fade-in-up"
        >
          {children}
        </div>
      )}

      {/* Floating button */}
      <Button
        variant="outline"
        className=" transition-all "
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Hide sample users" : "Show sample users"}
      >
        Sample Data
      </Button>
      <style>{`
        .animate-fade-in-up {
          animation: fadeInUp 0.22s cubic-bezier(.4,0,.2,1);
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(18px);}
          to { opacity: 1; transform: translateY(0);}
        }
        
      `}</style>
    </div>
  );
};

export default FloatingCard;
