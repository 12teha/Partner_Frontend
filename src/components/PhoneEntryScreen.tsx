import { motion } from 'motion/react';
import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { RotatingBackgrounds } from './RotatingBackgrounds';
import { LogIn, UserPlus } from 'lucide-react';
import { apiService } from '../services/api';

interface PhoneEntryScreenProps {
  onGetOTP: (phoneNumber: string) => void;
  onNavigateToRegister: () => void;
}

export function PhoneEntryScreen({ onGetOTP, onNavigateToRegister }: PhoneEntryScreenProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGetOTP = async () => {
    if (phoneNumber.length >= 10) {
      setIsLoading(true);
      setError('');

      try {
        await apiService.getOTP({ phone: phoneNumber });
        onGetOTP(phoneNumber);
      } catch (error) {
        setError('Failed to send OTP. Please try again.');
        console.error('Failed to get OTP:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <RotatingBackgrounds />
      
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Register/Login Icons */}
        <div className="flex justify-center space-x-8 pt-16 mb-8">
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="bg-white/20 backdrop-blur-sm p-4 rounded-full opacity-50"
          >
            <div className="w-12 h-12 bg-gray-400 rounded-full flex items-center justify-center">
              <UserPlus className="h-6 w-6 text-white" />
            </div>
            <p className="text-center text-sm mt-2 text-white">Register</p>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="bg-primary/20 backdrop-blur-sm p-4 rounded-full"
          >
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
              <LogIn className="h-6 w-6 text-white" />
            </div>
            <p className="text-center text-sm mt-2 text-white">Login</p>
          </motion.div>
        </div>

        {/* Top section */}
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-8 bg-white/90 backdrop-blur-sm rounded-xl p-6"
          >
            <h2 className="text-2xl text-gray-800 mb-2">
              Welcome to <span className="text-primary">Offer</span><span className="text-red-600">Beez</span>
            </h2>
            <p className="text-gray-600">Connect businesses, create opportunities</p>
          </motion.div>
        </div>

        {/* Bottom form section */}
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white/95 backdrop-blur-sm rounded-t-3xl p-6 shadow-lg"
        >
          <div className="max-w-sm mx-auto">
            <h3 className="text-xl mb-6 text-center">Enter your mobile number</h3>
            
            {/* Phone number input */}
            <div className="space-y-4 mb-6">
              <div className="flex gap-3">
                <div className="flex items-center px-3 py-2 bg-gray-100 rounded-lg border">
                  <span className="text-gray-700">🇮🇳 +91</span>
                </div>
                <Input
                  type="tel"
                  placeholder="Enter mobile number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="flex-1"
                />
              </div>
              
              <Button
                onClick={handleGetOTP}
                disabled={phoneNumber.length < 10 || isLoading}
                className="w-full bg-primary hover:bg-primary/90 text-white py-3 rounded-lg disabled:opacity-50"
              >
                {isLoading ? 'Sending OTP...' : 'Get OTP'}
              </Button>

              {error && (
                <div className="text-red-500 text-sm text-center mt-2">
                  {error}
                </div>
              )}

              {/* Register Link */}
              <div className="text-center mt-4">
                <p className="text-gray-600 text-sm">
                  Don't have an account?{' '}
                  <button
                    onClick={onNavigateToRegister}
                    className="text-primary hover:text-primary/80 underline font-medium"
                  >
                    Please register
                  </button>
                </p>
              </div>
            </div>

            {/* Terms and Privacy */}
            <div className="text-center text-sm text-gray-600 space-y-2">
              <p>By continuing, you agree to our</p>
              <div className="flex justify-center gap-4">
                <button className="text-primary hover:text-primary/80 underline">
                  Terms & Conditions
                </button>
                <span>•</span>
                <button className="text-red-600 hover:text-red-700 underline">
                  Privacy Policy
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}