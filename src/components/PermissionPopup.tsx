import { motion, AnimatePresence } from 'motion/react';
import { Camera, FolderOpen, MapPin } from 'lucide-react';
import { useState, useEffect } from 'react';

interface PermissionPopupProps {
  onComplete: () => void;
}

export function PermissionPopup({ onComplete }: PermissionPopupProps) {
  const [showPermission, setShowPermission] = useState(true);

  const permissions = [
    {
      icon: Camera,
      title: 'Camera',
      description: 'Access Camera',
      detail: 'To take photos of your business and products'
    },
    {
      icon: FolderOpen,
      title: 'Storage',
      description: 'Access Storage',
      detail: 'To save and upload business images and documents'
    },
    {
      icon: MapPin,
      title: 'Location',
      description: 'Access Location',
      detail: 'To find nearby businesses and customers'
    }
  ];

  const handleAllowAll = () => {
    setShowPermission(false);
    setTimeout(() => {
      onComplete();
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Blur overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
      />
      
      <AnimatePresence mode="wait">
        {showPermission && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative bg-white rounded-2xl shadow-2xl max-w-sm w-full mx-4 overflow-hidden"
          >
            {/* App header */}
            <div className="flex items-center gap-3 p-4 bg-gray-50 border-b border-gray-100">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">OB</span>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">OfferBeez</h3>
                <p className="text-xs text-gray-500">Business Partner App</p>
              </div>
            </div>

            {/* Permission content */}
            <div className="p-6">
              <h3 className="font-medium text-gray-900 mb-4 text-center">
                "OfferBeez" needs the following permissions
              </h3>

              {/* Permission list */}
              <div className="space-y-4 mb-6">
                {permissions.map((permission, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <permission.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 text-sm">{permission.description}</h4>
                      <p className="text-xs text-gray-600">{permission.detail}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action buttons */}
              <div className="space-y-3">
                <button
                  onClick={handleAllowAll}
                  className="w-full bg-primary text-white py-3 px-4 rounded-lg font-medium hover:bg-primary/90 transition-colors"
                >
                  Allow All Permissions
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}