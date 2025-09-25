import { motion } from 'motion/react';

interface SuccessNotificationProps {
  isVisible: boolean;
  title: string;
  message: string;
  partnerName?: string;
  onComplete?: () => void;
  duration?: number;
}

export function SuccessNotification({ 
  isVisible, 
  title, 
  message, 
  partnerName = "Partner",
  onComplete,
  duration = 3000 
}: SuccessNotificationProps) {
  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 z-50"
    >
      <motion.div
        initial={{ scale: 0.5 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="bg-white rounded-3xl p-8 max-w-sm w-full text-center"
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 0.5 }}
          className="text-6xl mb-4"
        >
          🎉
        </motion.div>
        <h3 className="text-xl mb-2">{title.replace("{partnerName}", partnerName)}</h3>
        <p className="text-gray-600 text-sm mb-4">
          {message}
        </p>
        <p className="text-primary text-sm">Thank you for choosing OfferBeez!</p>
        
        {/* Animated progress bar */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{ duration: duration / 1000 }}
          className="mt-6 h-2 bg-primary rounded-full"
          onAnimationComplete={onComplete}
        />
      </motion.div>
    </motion.div>
  );
}