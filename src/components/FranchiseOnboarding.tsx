import { motion } from 'motion/react';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, Camera, Upload, CheckCircle2, MapPin } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';

interface FranchiseOnboardingProps {
  onBack: () => void;
  onComplete: () => void;
}

export function FranchiseOnboarding({ onBack, onComplete }: FranchiseOnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [formData, setFormData] = useState({
    userName: '',
    alternativePhone: '',
    email: '',
    password: '',
    address: '',
    aadhaarNumber: '',
    panNumber: '',
    bankName: '',
    branchName: '',
    ifscCode: '',
    bankAccountNumber: '',
    termsAccepted: false,
    privacyAccepted: false
  });

  const districts = ['Bengaluru', 'Mysore', 'Hubli', 'Mangalore', 'Belgaum', 'Gulbarga'];

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDistrictSelect = (district: string) => {
    setSelectedDistrict(district);
    setCurrentStep(1);
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleSubmit = () => {
    if (formData.termsAccepted && formData.privacyAccepted) {
      onComplete();
    }
  };

  const stepTitles = [
    "Choose your franchise district to begin your journey",
    "Fill in your first detail with confidence – your future self will thank you!",
    "You're halfway there! Success comes from consistency. Keep going",
    "Final step and you'll be ready to shine! Let's complete this together."
  ];

  const renderDistrictSelection = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div>
        <Label>Select Your District</Label>
        <div className="mt-3 space-y-3">
          {districts.map((district) => (
            <motion.div
              key={district}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                variant="outline"
                className="w-full h-14 flex items-center justify-between hover:border-pink-400 hover:bg-pink-50"
                onClick={() => handleDistrictSelect(district)}
              >
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-gray-500" />
                  <span className="font-medium">{district}</span>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400" />
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );

  const renderStep1 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="bg-gradient-to-r from-pink-50 to-blue-50 p-4 rounded-lg mb-6">
        <div className="flex items-center gap-2 text-sm text-gray-700">
          <MapPin className="w-4 h-4" />
          <span>Selected District: <strong>{selectedDistrict}</strong></span>
        </div>
      </div>

      <div>
        <Label htmlFor="userName">User Name</Label>
        <Input
          id="userName"
          value={formData.userName}
          onChange={(e) => handleInputChange('userName', e.target.value)}
          placeholder="Enter your full name"
          className="mt-2"
        />
      </div>

      <div>
        <Label htmlFor="alternativePhone">Alternative Phone Number</Label>
        <Input
          id="alternativePhone"
          value={formData.alternativePhone}
          onChange={(e) => handleInputChange('alternativePhone', e.target.value)}
          placeholder="Enter alternative phone number"
          className="mt-2"
        />
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => handleInputChange('email', e.target.value)}
          placeholder="Enter your email address"
          className="mt-2"
        />
      </div>

      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          value={formData.password}
          onChange={(e) => handleInputChange('password', e.target.value)}
          placeholder="Create a secure password"
          className="mt-2"
        />
      </div>

      <div>
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          value={formData.address}
          onChange={(e) => handleInputChange('address', e.target.value)}
          placeholder="Enter your complete address"
          className="mt-2"
        />
      </div>
    </motion.div>
  );

  const renderStep2 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div>
        <Label htmlFor="aadhaarNumber">Aadhaar Number</Label>
        <div className="flex gap-3 mt-2">
          <Input
            id="aadhaarNumber"
            value={formData.aadhaarNumber}
            onChange={(e) => handleInputChange('aadhaarNumber', e.target.value)}
            placeholder="Enter Aadhaar number"
            className="flex-1"
          />
          <Button variant="outline" size="sm" className="px-3">
            <Camera className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div>
        <Label htmlFor="panNumber">PAN Number</Label>
        <div className="flex gap-3 mt-2">
          <Input
            id="panNumber"
            value={formData.panNumber}
            onChange={(e) => handleInputChange('panNumber', e.target.value)}
            placeholder="Enter PAN number"
            className="flex-1"
          />
          <Button variant="outline" size="sm" className="px-3">
            <Camera className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div>
        <Label htmlFor="bankName">Bank Name</Label>
        <Input
          id="bankName"
          value={formData.bankName}
          onChange={(e) => handleInputChange('bankName', e.target.value)}
          placeholder="Enter bank name"
          className="mt-2"
        />
      </div>

      <div>
        <Label htmlFor="branchName">Branch Name</Label>
        <Input
          id="branchName"
          value={formData.branchName}
          onChange={(e) => handleInputChange('branchName', e.target.value)}
          placeholder="Enter branch name"
          className="mt-2"
        />
      </div>

      <div>
        <Label htmlFor="ifscCode">IFSC Code</Label>
        <Input
          id="ifscCode"
          value={formData.ifscCode}
          onChange={(e) => handleInputChange('ifscCode', e.target.value)}
          placeholder="Enter IFSC code"
          className="mt-2"
        />
      </div>

      <div>
        <Label htmlFor="bankAccountNumber">Bank Account Number</Label>
        <Input
          id="bankAccountNumber"
          value={formData.bankAccountNumber}
          onChange={(e) => handleInputChange('bankAccountNumber', e.target.value)}
          placeholder="Enter bank account number"
          className="mt-2"
        />
      </div>

      <div>
        <Label>Cancelled Cheque / Passbook (front page)</Label>
        <Button variant="outline" className="w-full mt-2 h-12">
          <Upload className="w-5 h-5 mr-2" />
          Upload Document
        </Button>
      </div>
    </motion.div>
  );

  const renderStep3 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      <div className="text-center">
        <Label>Live Selfie</Label>
        <Button variant="outline" className="w-full mt-2 h-32 flex flex-col gap-2">
          <Camera className="w-8 h-8 text-gray-400" />
          <span className="text-sm text-gray-600">Take Live Selfie</span>
        </Button>
      </div>

      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="terms"
            checked={formData.termsAccepted}
            onCheckedChange={(checked) => handleInputChange('termsAccepted', checked as boolean)}
          />
          <Label htmlFor="terms" className="text-sm">
            I accept the Terms & Conditions
          </Label>
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="privacy"
            checked={formData.privacyAccepted}
            onCheckedChange={(checked) => handleInputChange('privacyAccepted', checked as boolean)}
          />
          <Label htmlFor="privacy" className="text-sm">
            I accept the Privacy Policy
          </Label>
        </div>
      </div>

      <Button
        onClick={handleSubmit}
        disabled={!formData.termsAccepted || !formData.privacyAccepted}
        className="w-full bg-gradient-to-r from-pink-600 to-blue-600 hover:from-pink-700 hover:to-blue-700 text-white py-3 disabled:opacity-50"
      >
        <CheckCircle2 className="w-5 h-5 mr-2" />
        Submit Application
      </Button>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <h1 className="text-lg font-semibold">
          Franchise Onboarding
        </h1>
        <div className="w-10" />
      </div>

      <div className="p-6">
        {/* Progress Indicator */}
        {currentStep > 0 && (
          <div className="flex items-center justify-center mb-8">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                    step === currentStep
                      ? 'bg-gradient-to-r from-pink-600 to-blue-600 text-white'
                      : step < currentStep
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {step < currentStep ? <CheckCircle2 className="w-5 h-5" /> : step}
                </div>
                {step < 3 && (
                  <div
                    className={`w-16 h-1 mx-2 ${
                      step < currentStep ? 'bg-green-500' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Step Title */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            {currentStep === 0 ? 'District Selection' : `Step ${currentStep}`}
          </h2>
          <p className="text-gray-600 text-sm leading-relaxed">
            {stepTitles[currentStep]}
          </p>
        </motion.div>

        {/* Form Content */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          {currentStep === 0 && renderDistrictSelection()}
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}

          {/* Navigation Buttons */}
          {currentStep > 0 && currentStep < 3 && (
            <div className="flex justify-end mt-8">
              <Button
                onClick={handleNext}
                className="bg-gradient-to-r from-pink-600 to-blue-600 hover:from-pink-700 hover:to-blue-700 text-white px-8"
              >
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}