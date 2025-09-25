
import { motion } from 'motion/react';
import { useState, useEffect } from 'react';

interface Permission {
  id: string;
  title: string;
  description: string;
  icon: string;
}

interface WelcomeScreenProps {
  onGetStarted: () => void;
}

export function WelcomeScreen({ onGetStarted }: WelcomeScreenProps) {
  const [currentStep, setCurrentStep] = useState<'welcome' | 'permissions' | 'complete'>('welcome');
  const [currentPermissionIndex, setCurrentPermissionIndex] = useState(0);
  const [showPermissionModal, setShowPermissionModal] = useState(false);

  const permissions: Permission[] = [
    {
      id: 'camera',
      title: 'Camera Access',
      description: 'Take photos for document verification and business registration',
      icon: '📸'
    },
    {
      id: 'location',
      title: 'Location Access',
      description: 'Find nearby businesses and provide location-based services',
      icon: '📍'
    },
    {
      id: 'storage',
      title: 'Storage Access',
      description: 'Save and manage your business documents and photos',
      icon: '💾'
    }
  ];

  const handleGetStarted = () => {
    setCurrentStep('permissions');
    setTimeout(() => {
      setShowPermissionModal(true);
    }, 500);
  };

  // Auto start permissions after 3 seconds
  useEffect(() => {
    if (currentStep === 'welcome') {
      const timer = setTimeout(() => {
        handleGetStarted();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [currentStep]);

  const handlePermissionAllow = () => {
    if (currentPermissionIndex < permissions.length - 1) {
      setCurrentPermissionIndex(prev => prev + 1);
    } else {
      setShowPermissionModal(false);
      setCurrentStep('complete');
      setTimeout(() => {
        onGetStarted();
      }, 1000);
    }
  };

  const handlePermissionDeny = () => {
    // For demo purposes, we'll proceed anyway
    handlePermissionAllow();
  };

  const currentPermission = permissions[currentPermissionIndex];

  if (currentStep === 'welcome') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-100 via-orange-50 to-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center z-20"
        >
          {/* Location Logo */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0, rotate: -180 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ duration: 1.2, type: "spring" }}
            className="mb-8 mx-auto w-32 h-32 flex items-center justify-center"
          >
            <motion.img
              src="/assets/location-logo.png"
              alt="Location Logo"
              className="w-full h-full object-contain"
              animate={{
                scale: [1, 1.05, 1]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          </motion.div>

          {/* Logo */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mb-8"
          >
            <h1 className="text-5xl mb-2">
              <span className="text-primary">Offer</span>
              <span className="text-red-600">Beez</span>
            </h1>
          </motion.div>

          {/* Sales Partner Title */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mb-4"
          >
            <h2 className="text-2xl text-gray-800 mb-2">Sales Partner</h2>
          </motion.div>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-lg text-gray-600 mb-12 px-4"
          >
            One platform endless promotions
          </motion.p>
        </motion.div>

        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="absolute -top-10 -right-10 w-32 h-32 border-2 border-orange-300 rounded-full opacity-40"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
            className="absolute -bottom-10 -left-10 w-40 h-40 border-2 border-orange-400 rounded-full opacity-30"
          />
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-1/3 left-10 w-20 h-20 bg-orange-200 rounded-full opacity-20"
          />
          <motion.div
            animate={{ scale: [1.2, 1, 1.2] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-1/3 right-16 w-24 h-24 bg-orange-300 rounded-full opacity-15"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-100 via-orange-50 to-white relative">
      {/* Backdrop Blur */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6">
        {/* Permission Modal */}
        {showPermissionModal && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, type: "spring" }}
            className="bg-white rounded-3xl p-8 max-w-sm w-full mx-4 shadow-2xl"
          >
            {/* Permission Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="text-6xl mb-6 text-center"
            >
              {currentPermission.icon}
            </motion.div>

            {/* Permission Title */}
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-xl mb-4 text-center text-gray-800"
            >
              {currentPermission.title}
            </motion.h2>

            {/* Permission Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-gray-600 text-center mb-8 text-sm leading-relaxed"
            >
              {currentPermission.description}
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex space-x-3"
            >
              <button
                onClick={handlePermissionDeny}
                className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-full text-sm hover:bg-gray-300 transition-colors"
              >
                Not Now
              </button>
              <button
                onClick={handlePermissionAllow}
                className="flex-1 bg-primary text-white py-3 px-6 rounded-full text-sm hover:bg-primary/90 transition-colors"
              >
                Allow
              </button>
            </motion.div>

            {/* Progress Indicator */}
            <div className="flex justify-center mt-6 space-x-2">
              {permissions.map((_, index) => (
                <motion.div
                  key={index}
                  className={`w-2 h-2 rounded-full ${
                    index <= currentPermissionIndex ? 'bg-primary' : 'bg-gray-300'
                  }`}
                  animate={{ 
                    scale: index === currentPermissionIndex ? 1.2 : 1,
                    opacity: index === currentPermissionIndex ? 1 : 0.6
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}

        {/* Bottom instruction */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="absolute bottom-8 left-0 right-0 text-center"
        >
          <p className="text-white/80 text-sm">
            Tap to continue
          </p>
        </motion.div>
      </div>
    </div>
  );
}