import { Camera, Upload, X, Check, AlertCircle } from "lucide-react";
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { apiService } from "../../services/api";

interface ImageUploadProps {
  label: string;
  value?: string; // URL of uploaded image (for preview)
  file?: File; // Currently selected file
  onChange: (file: File | null) => void; // Now passes File instead of URL
  error?: string;
  required?: boolean;
  className?: string;
}

export function ImageUpload({
  label,
  value,
  file,
  onChange,
  error,
  required = false,
  className = ""
}: ImageUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Create preview from file or value
  const getPreviewUrl = () => {
    if (file) {
      return URL.createObjectURL(file);
    }
    return value || null;
  };

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setLocalError('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      setLocalError('File size must be less than 5MB');
      return;
    }

    // Clear any previous errors
    setLocalError('');

    // Just pass the file to parent - no upload yet!
    // Upload will happen when form is submitted
    onChange(file);

    console.log(`📁 File selected: ${file.name} (${file.size} bytes)`);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const removeImage = () => {
    setPreview(null);
    onChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Label */}
      <label className="text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      {/* Upload Area */}
      <div className="relative">
        <motion.div
          className={`
            relative border-2 border-dashed rounded-xl p-4 transition-all duration-200 cursor-pointer
            ${isDragOver
              ? 'border-primary bg-primary/5 scale-[1.02]'
              : (file || value)
                ? 'border-green-500 bg-green-50'
                : (error || localError)
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-300 bg-gray-50 hover:border-gray-400 hover:bg-gray-100'
            }
          `}
          onClick={!(file || value) ? openFileDialog : undefined}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          whileHover={!(file || value) ? { scale: 1.01 } : {}}
          whileTap={!(file || value) ? { scale: 0.99 } : {}}
        >
          <AnimatePresence mode="wait">
            {(file || value) ? (
              // Preview State
              <motion.div
                key="preview"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="relative"
              >
                <img
                  src={getPreviewUrl() || ''}
                  alt={label}
                  className="w-full h-48 object-cover rounded-lg"
                />

                {/* Overlay with controls */}
                <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors rounded-lg flex items-center justify-center opacity-0 hover:opacity-100">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={openFileDialog}
                      className="p-2 bg-white/90 rounded-full hover:bg-white shadow-lg transition-colors"
                    >
                      <Camera className="w-5 h-5 text-gray-700" />
                    </button>
                    <button
                      type="button"
                      onClick={removeImage}
                      className="p-2 bg-white/90 rounded-full hover:bg-white shadow-lg transition-colors"
                    >
                      <X className="w-5 h-5 text-red-600" />
                    </button>
                  </div>
                </div>

                {/* Success indicator */}
                <div className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-1">
                  <Check className="w-4 h-4" />
                </div>
              </motion.div>
            ) : (
              // Empty State
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="text-center py-8"
              >
                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Upload className="w-8 h-8 text-gray-500" />
                </div>
                <h3 className="text-lg font-medium text-gray-700 mb-2">
                  Upload {label}
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  Drag and drop your image here, or click to browse
                </p>
                <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                  <span>Supports: JPG, PNG, WEBP</span>
                  <span>•</span>
                  <span>Max size: 5MB</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleInputChange}
          className="hidden"
        />
      </div>

      {/* Error message */}
      {(error || localError) && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-sm text-red-600"
        >
          <AlertCircle className="w-4 h-4" />
          <span>{error || localError}</span>
        </motion.div>
      )}

      {/* Success message */}
      {file && !error && !localError && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-sm text-green-600"
        >
          <Check className="w-4 h-4" />
          <span>Image selected - will upload when form is submitted</span>
        </motion.div>
      )}
    </div>
  );
}