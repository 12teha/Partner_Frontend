import { ArrowLeft } from "lucide-react";
import { Button } from "../ui/button";

interface BackButtonProps {
  onClick: () => void;
  className?: string;
}

export function BackButton({ onClick, className = "" }: BackButtonProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClick}
      className={`absolute top-4 left-4 z-10 p-2 ${className}`}
    >
      <ArrowLeft className="h-5 w-5 text-primary" />
    </Button>
  );
}