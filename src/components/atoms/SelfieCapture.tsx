import { Camera, User } from "lucide-react";
import { Button } from "../ui/button";
import { useState } from "react";

interface SelfieCaptureProps {
  onCapture: () => void;
}

export function SelfieCapture({ onCapture }: SelfieCaptureProps) {
  const [captured, setCaptured] = useState(false);

  const handleCapture = () => {
    setCaptured(true);
    onCapture();
  };

  return (
    <div className="space-y-4">
      <Button
        type="button"
        onClick={handleCapture}
        className="w-full bg-primary hover:bg-primary/90 text-white py-3"
      >
        <Camera className="mr-2 h-5 w-5" />
        Take Live Selfie
      </Button>

      {captured && (
        <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300 max-w-48 mx-auto">
          <div className="text-center">
            <User className="h-16 w-16 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500">Your Selfie</p>
          </div>
        </div>
      )}
    </div>
  );
}