import { Camera } from "lucide-react";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { useState } from "react";

interface DocumentUploadProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  showImages?: number | boolean;
  frontImage?: string;
  backImage?: string;
  singleImage?: string;
  onImageCapture?: (type: 'front' | 'back' | 'single') => void;
}

export function DocumentUpload({ 
  label, 
  placeholder, 
  value, 
  onChange, 
  showImages = false,
  frontImage,
  backImage,
  singleImage,
  onImageCapture 
}: DocumentUploadProps) {
  const [showPreview, setShowPreview] = useState(!!showImages);

  const handleCameraClick = () => {
    setShowPreview(true);
    if (onImageCapture) {
      if (label.toLowerCase().includes('aadhar') || label.toLowerCase().includes('pan')) {
        onImageCapture('front');
      } else {
        onImageCapture('single');
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <Label htmlFor={label.toLowerCase().replace(/\s+/g, '-')}>{label}</Label>
          <Input
            id={label.toLowerCase().replace(/\s+/g, '-')}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="mt-2"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCameraClick}
          className="p-2 mt-7"
        >
          <Camera className="h-4 w-4 text-primary" />
        </Button>
      </div>

      {/* Image Previews */}
      {showPreview && (
        <div className="space-y-3">
          {showImages === 2 || (showImages === true && label.toLowerCase().includes('aadhar')) ? (
            <div className="grid grid-cols-2 gap-3">
              <div className="aspect-[3/2] bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                <div className="text-center">
                  <Camera className="h-6 w-6 text-gray-400 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">Front Side</p>
                </div>
              </div>
              <div className="aspect-[3/2] bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                <div className="text-center">
                  <Camera className="h-6 w-6 text-gray-400 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">Back Side</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="aspect-[3/2] bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
              <div className="text-center">
                <Camera className="h-6 w-6 text-gray-400 mx-auto mb-2" />
                <p className="text-xs text-gray-500">Document Image</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}