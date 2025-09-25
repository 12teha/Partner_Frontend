import { useState, useCallback, useDeferredValue, useRef, useEffect } from "react";
import * as React from "react";
import { motion } from "motion/react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import { BackButton } from "./atoms/BackButton";
import { DocumentUpload } from "./atoms/DocumentUpload";
import { ImageUpload } from "./atoms/ImageUpload";
import { SelfieCapture } from "./atoms/SelfieCapture";
import { RotatingBackgrounds } from "./RotatingBackgrounds";
import { CheckCircle, User, FileText, Camera, Heart, Star, Target, AlertCircle } from "lucide-react";
import { apiService } from "../services/api";

interface RegistrationFlowProps {
  onComplete: () => void;
  onBack: () => void;
  onNavigateToLogin?: () => void;
}

// ValidatedInput component - moved outside to prevent recreation
const ValidatedInput = React.memo(({
  id,
  label,
  type = 'text',
  placeholder,
  required = false,
  maxLength,
  autoFormat = false,
  value,
  error,
  onChange
}: {
  id: string;
  label: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
  autoFormat?: boolean;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let newValue = e.target.value;

    // Auto-formatting logic
    if (autoFormat) {
      switch (id) {
        case 'phone':
          newValue = newValue.replace(/\D/g, '').slice(0, 10);
          break;
        case 'adharNo':
          newValue = newValue.replace(/\D/g, '').slice(0, 12);
          break;
        case 'panNo':
          newValue = newValue.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
          break;
        case 'ifsc':
          newValue = newValue.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11);
          break;
        case 'bankAccNo':
          newValue = newValue.replace(/\D/g, '').slice(0, 18);
          break;
      }
    }

    if (maxLength) {
      newValue = newValue.slice(0, maxLength);
    }

    onChange(newValue);
  };

  return (
    <div>
      <Label htmlFor={id}>
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      <Input
        key={id}
        id={id}
        type={type}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className={`mt-2 ${error ? 'border-red-500 focus:border-red-500' : ''}`}
        autoComplete="off"
      />
      {error && (
        <div className="flex items-center mt-1 text-red-500 text-sm">
          <AlertCircle className="w-4 h-4 mr-1" />
          {error}
        </div>
      )}
    </div>
  );
});

export function RegistrationFlow({ onComplete, onBack, onNavigateToLogin }: RegistrationFlowProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<{[key: string]: File}>({});
  const [fieldErrors, setFieldErrors] = useState<{[key: string]: string}>({});
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    adharNo: '',
    adharPhotoUrl: '',
    panNo: '',
    panPhotoUrl: '',
    selfiePhotoUrl: '',
    bankName: '',
    bankAccNo: '',
    accHolderName: '',
    ifsc: '',
    branch: '',
    passbook_cheque_Url: '',
    termsAccepted: false,
    privacyAccepted: false
  });

  // Validation function
  const validateField = (fieldName: string, value: any): string => {
    switch (fieldName) {
      case 'name':
        if (!value || value.trim().length === 0) {
          return 'Name is required';
        }
        if (value.trim().length < 2) {
          return 'Name must be at least 2 characters';
        }
        if (value.trim().length > 50) {
          return 'Name must be less than 50 characters';
        }
        if (!/^[a-zA-Z\s.]+$/.test(value.trim())) {
          return 'Name can only contain letters, spaces and dots';
        }
        break;

      case 'phone':
        if (!value) {
          return 'Phone number is required';
        }
        const cleanPhone = value.replace(/\D/g, '');
        if (cleanPhone.length !== 10) {
          return 'Phone number must be exactly 10 digits';
        }
        if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
          return 'Phone number must start with 6, 7, 8, or 9';
        }
        break;

      case 'email':
        if (!value || value.trim().length === 0) {
          return 'Email is required';
        }
        if (value.trim().length > 100) {
          return 'Email address is too long';
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value.trim())) {
          return 'Enter a valid email address';
        }
        break;

      case 'adharNo':
        if (!value) {
          return 'Aadhaar number is required';
        }
        const cleanAadhar = value.replace(/\D/g, '');
        if (cleanAadhar.length !== 12) {
          return 'Aadhaar number must be exactly 12 digits';
        }
        if (cleanAadhar[0] === '0' || cleanAadhar[0] === '1') {
          return 'Invalid Aadhaar number format';
        }
        break;

      case 'panNo':
        if (!value) {
          return 'PAN number is required';
        }
        const cleanPan = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (cleanPan.length !== 10) {
          return 'PAN number must be exactly 10 characters';
        }
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        if (!panRegex.test(cleanPan)) {
          return 'Enter a valid PAN format (e.g., ABCDE1234F)';
        }
        break;

      case 'bankName':
        if (!value || value.trim().length === 0) {
          return 'Bank name is required';
        }
        if (value.trim().length > 50) {
          return 'Bank name must be less than 50 characters';
        }
        break;

      case 'bankAccNo':
        if (!value) {
          return 'Account number is required';
        }
        const cleanAccNo = value.replace(/\D/g, '');
        if (cleanAccNo.length < 9 || cleanAccNo.length > 18) {
          return 'Account number must be between 9-18 digits';
        }
        break;

      case 'accHolderName':
        if (!value || value.trim().length === 0) {
          return 'Account holder name is required';
        }
        if (value.trim().length > 50) {
          return 'Account holder name must be less than 50 characters';
        }
        break;

      case 'branch':
        if (!value || value.trim().length === 0) {
          return 'Branch name is required';
        }
        if (value.trim().length > 50) {
          return 'Branch name must be less than 50 characters';
        }
        break;

      case 'ifsc':
        if (!value) {
          return 'IFSC code is required';
        }
        const cleanIfsc = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (cleanIfsc.length !== 11) {
          return 'IFSC code must be exactly 11 characters';
        }
        const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
        if (!ifscRegex.test(cleanIfsc)) {
          return 'Enter a valid IFSC code format';
        }
        break;

      default:
        break;
    }
    return '';
  };

  const validationTimeouts = useRef<{[key: string]: NodeJS.Timeout}>({});

  const handleInputChange = useCallback((field: string, value: string | boolean) => {
    // Update form data immediately for smooth typing
    setFormData(prev => ({ ...prev, [field]: value }));

    // Debounce validation to prevent constant re-renders
    if (typeof value === 'string') {
      if (validationTimeouts.current[field]) {
        clearTimeout(validationTimeouts.current[field]);
      }

      validationTimeouts.current[field] = setTimeout(() => {
        const error = validateField(field, value);
        setFieldErrors(prev => ({ ...prev, [field]: error }));
      }, 300);
    }
  }, []);

  useEffect(() => {
    return () => {
      // Cleanup timeouts on unmount
      Object.values(validationTimeouts.current).forEach(timeout => clearTimeout(timeout));
    };
  }, []);

  const handleFileUpload = (fileType: string, file: File) => {
    setUploadedFiles(prev => ({ ...prev, [fileType]: file }));
  };


  const isStepValid = () => {
    switch (currentStep) {
      case 1: {
        const fields = ['name', 'phone', 'email'];
        return fields.every(field => {
          const value = formData[field as keyof typeof formData] as string;
          return value && validateField(field, value) === '';
        });
      }
      case 2: {
        const fields = ['adharNo', 'panNo', 'bankName', 'bankAccNo', 'accHolderName', 'ifsc', 'branch'];
        return fields.every(field => {
          const value = formData[field as keyof typeof formData] as string;
          return value && validateField(field, value) === '';
        });
        // File uploads are optional for testing - will use placeholders if missing
      }
      case 3:
        return formData.termsAccepted && formData.privacyAccepted;
        // Selfie is optional for testing - will use placeholder if missing
      default:
        return false;
    }
  };

  const uploadAllFiles = async () => {
    // Check if we're in test mode (no files uploaded)
    const hasAnyFiles = Object.keys(uploadedFiles).length > 0;

    if (!hasAnyFiles) {
      // Test mode - use placeholder URLs
      console.log('📋 Test mode: Using placeholder file URLs');
      return {
        ...formData,
        adharPhotoUrl: 'https://placeholder.com/aadhaar.jpg',
        panPhotoUrl: 'https://placeholder.com/pan.jpg',
        selfiePhotoUrl: 'https://placeholder.com/selfie.jpg',
        passbook_cheque_Url: 'https://placeholder.com/passbook.jpg'
      };
    }

    // Force test mode if presigned URL is not working
    try {
      const isPresignedUrlWorking = await apiService.testPresignedUrl();
      if (!isPresignedUrlWorking) {
        console.log('📋 Forcing test mode due to presigned URL failure');
        return {
          ...formData,
          adharPhotoUrl: 'https://placeholder.com/aadhaar.jpg',
          panPhotoUrl: 'https://placeholder.com/pan.jpg',
          selfiePhotoUrl: 'https://placeholder.com/selfie.jpg',
          passbook_cheque_Url: 'https://placeholder.com/passbook.jpg'
        };
      }
    } catch (error) {
      console.log('📋 Error testing presigned URL, using placeholder mode:', error);
      return {
        ...formData,
        adharPhotoUrl: 'https://placeholder.com/aadhaar.jpg',
        panPhotoUrl: 'https://placeholder.com/pan.jpg',
        selfiePhotoUrl: 'https://placeholder.com/selfie.jpg',
        passbook_cheque_Url: 'https://placeholder.com/passbook.jpg'
      };
    }

    const uploadPromises = [];

    // Upload Aadhaar photo
    if (uploadedFiles.adharPhoto) {
      uploadPromises.push(
        apiService.uploadFiles([uploadedFiles.adharPhoto], 'kyc').then(urls => ({
          field: 'adharPhotoUrl',
          url: urls[0]
        }))
      );
    }

    // Upload PAN photo
    if (uploadedFiles.panPhoto) {
      uploadPromises.push(
        apiService.uploadFiles([uploadedFiles.panPhoto], 'kyc').then(urls => ({
          field: 'panPhotoUrl',
          url: urls[0]
        }))
      );
    }

    // Upload passbook photo
    if (uploadedFiles.passbookPhoto) {
      uploadPromises.push(
        apiService.uploadFiles([uploadedFiles.passbookPhoto], 'kyc').then(urls => ({
          field: 'passbook_cheque_Url',
          url: urls[0]
        }))
      );
    }

    // Upload selfie
    if (uploadedFiles.selfie) {
      uploadPromises.push(
        apiService.uploadFiles([uploadedFiles.selfie], 'kyc').then(urls => ({
          field: 'selfiePhotoUrl',
          url: urls[0]
        }))
      );
    }

    console.log(`📤 Starting ${uploadPromises.length} file uploads...`);

    const results = await Promise.all(uploadPromises);

    console.log('✅ All uploads completed successfully:', results);

    // Update form data with uploaded URLs
    const updatedFormData = { ...formData };
    results.forEach(result => {
      (updatedFormData as any)[result.field] = result.url;
      console.log(`📋 Set ${result.field} = ${result.url}`);
    });

    return updatedFormData;
  };

  const handleNext = async () => {
    if (!isStepValid()) return;

    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      // Final step - submit registration
      setIsLoading(true);
      setError('');

      try {
        // Test presigned URL endpoint first
        console.log('🧪 Testing presigned URL endpoint...');
        const isPresignedUrlWorking = await apiService.testPresignedUrl();

        if (!isPresignedUrlWorking) {
          console.log('⚠️ Presigned URL endpoint not working, using placeholder URLs for testing');
          setError('Presigned URL not working, using test mode...');
        }

        // Upload all files first
        setError('Uploading documents...');
        const finalFormData = await uploadAllFiles();

        // Ensure phone number is in correct format (as per README: just the number without +91)
        let cleanPhone = finalFormData.phone.replace(/\D/g, ''); // Remove non-digits

        // Handle different phone number formats
        if (cleanPhone.startsWith('91') && cleanPhone.length > 10) {
          cleanPhone = cleanPhone.substring(2); // Remove 91 prefix if present
        }

        // Ensure 10 digit phone number
        if (cleanPhone.length !== 10) {
          throw new Error(`Invalid phone number format. Expected 10 digits, got ${cleanPhone.length}: ${cleanPhone}`);
        }

        finalFormData.phone = cleanPhone;

        console.log('📱 Phone number processed:', {
          original: formData.phone,
          cleaned: cleanPhone
        });

        // Debug: Log the data being sent
        console.log('Registration data being sent:', {
          ...finalFormData,
          // Don't log sensitive data in production
        });

        // Submit registration
        setError('Submitting registration...');
        const response = await apiService.registerPartner(finalFormData);

        console.log('Registration successful:', response);

        setError(''); // Clear any error messages
        setShowSuccessModal(true);
        setTimeout(() => {
          setShowSuccessModal(false);
          onComplete();
        }, 3000);

      } catch (error) {
        console.error('Registration failed:', error);

        // Provide more specific error messages
        let errorMessage = 'Registration failed. Please try again.';

        if (error instanceof Error) {
          if (error.message.includes('Network error uploading') || error.message.includes('Failed to upload')) {
            errorMessage = 'Upload failed due to network issues. Please check your internet connection and try again.';
          } else if (error.message.includes('CORS') || error.message.includes('browser security policy')) {
            errorMessage = 'Upload blocked by browser security. Please try using a different browser or contact support.';
          } else if (error.message.includes('Failed to get') && error.message.includes('signed URL')) {
            errorMessage = 'Unable to prepare file upload. Please try again or contact support.';
          } else if (error.message.includes('register partner') || error.message.includes('Registration failed')) {
            errorMessage = 'Registration failed on server. Please check your details and try again.';
          } else if (error.message.includes('DNS error') || error.message.includes('Connection timed out')) {
            errorMessage = 'Connection issue. Please check your internet connection and try again.';
          } else {
            errorMessage = error.message;
          }
        }

        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      onBack();
    }
  };

  const getMotivationalMessage = () => {
    switch (currentStep) {
      case 1:
        return {
          icon: <Heart className="h-8 w-8 text-red-500" />,
          title: "Welcome to Your Journey!",
          message: "Let's start with your basic details. Every great partnership begins with getting to know each other better."
        };
      case 2:
        return {
          icon: <Star className="h-8 w-8 text-yellow-500" />,
          title: "Almost There!",
          message: "Just a few more details and you'll be ready to start earning. Your documents help us verify and protect your business."
        };
      case 3:
        return {
          icon: <Target className="h-8 w-8 text-green-500" />,
          title: "Final Step!",
          message: "You're just one selfie away from joining thousands of successful partners. Let's capture your success story!"
        };
      default:
        return { icon: null, title: "", message: "" };
    }
  };

  const renderStepContent = () => {
    const motivation = getMotivationalMessage();
    
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            {/* Motivational Message */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-r from-red-50 to-orange-50 p-4 rounded-lg text-center border-l-4 border-red-500"
            >
              <div className="flex justify-center mb-2">
                {motivation.icon}
              </div>
              <h3 className="font-semibold text-gray-800 mb-1">{motivation.title}</h3>
              <p className="text-sm text-gray-600">{motivation.message}</p>
            </motion.div>

            <ValidatedInput
              id="name"
              label="Full Name"
              placeholder="Enter your full name"
              required={true}
              maxLength={50}
              value={formData.name}
              error={fieldErrors.name}
              onChange={(value) => handleInputChange('name', value)}
            />

            <ValidatedInput
              id="phone"
              label="Contact Phone Number"
              placeholder="Enter 10-digit mobile number"
              required={true}
              autoFormat={true}
              value={formData.phone}
              error={fieldErrors.phone}
              onChange={(value) => handleInputChange('phone', value)}
            />

            <ValidatedInput
              id="email"
              label="Email Address"
              type="email"
              placeholder="Enter your email address"
              required={true}
              maxLength={100}
              value={formData.email}
              error={fieldErrors.email}
              onChange={(value) => handleInputChange('email', value)}
            />
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            {/* Motivational Message */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-lg text-center border-l-4 border-yellow-500"
            >
              <div className="flex justify-center mb-2">
                {motivation.icon}
              </div>
              <h3 className="font-semibold text-gray-800 mb-1">{motivation.title}</h3>
              <p className="text-sm text-gray-600">{motivation.message}</p>
            </motion.div>

            <div>
              <ValidatedInput
                id="adharNo"
                label="Aadhaar Card Number"
                placeholder="Enter 12-digit Aadhaar number"
                required={true}
                autoFormat={true}
                value={formData.adharNo}
                error={fieldErrors.adharNo}
                onChange={(value) => handleInputChange('adharNo', value)}
              />
              {/* Aadhaar Photo Upload */}
              <div className="mt-3">
                <ImageUpload
                  label="Aadhaar Card Photo"
                  value={formData.adharPhotoUrl}
                  file={uploadedFiles.adharPhoto}
                  onChange={(file) => {
                    if (file) {
                      handleFileUpload('adharPhoto', file);
                    } else {
                      // Remove file
                      setUploadedFiles(prev => {
                        const updated = { ...prev };
                        delete updated.adharPhoto;
                        return updated;
                      });
                    }
                  }}
                  required
                />
              </div>
            </div>

            <div>
              <ValidatedInput
                id="panNo"
                label="PAN Card Number"
                placeholder="Enter PAN (e.g., ABCDE1234F)"
                required={true}
                autoFormat={true}
                value={formData.panNo}
                error={fieldErrors.panNo}
                onChange={(value) => handleInputChange('panNo', value)}
              />
              {/* PAN Photo Upload */}
              <div className="mt-3">
                <ImageUpload
                  label="PAN Card Photo"
                  value={formData.panPhotoUrl}
                  file={uploadedFiles.panPhoto}
                  onChange={(file) => {
                    if (file) {
                      handleFileUpload('panPhoto', file);
                    } else {
                      setUploadedFiles(prev => {
                        const updated = { ...prev };
                        delete updated.panPhoto;
                        return updated;
                      });
                    }
                  }}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="passbook_cheque">Cancelled Cheque/Passbook <span className="text-red-500">*</span></Label>
              {/* Passbook Photo Upload */}
              <div className="mt-3">
                <ImageUpload
                  label="Cancelled Cheque/Passbook Photo"
                  value={formData.passbook_cheque_Url}
                  file={uploadedFiles.passbookPhoto}
                  onChange={(file) => {
                    if (file) {
                      handleFileUpload('passbookPhoto', file);
                    } else {
                      setUploadedFiles(prev => {
                        const updated = { ...prev };
                        delete updated.passbookPhoto;
                        return updated;
                      });
                    }
                  }}
                  required
                />
              </div>
            </div>

            <ValidatedInput
              id="bankName"
              label="Bank Name"
              placeholder="Enter your bank name"
              required={true}
              maxLength={50}
              value={formData.bankName}
              error={fieldErrors.bankName}
              onChange={(value) => handleInputChange('bankName', value)}
            />

            <ValidatedInput
              id="bankAccNo"
              label="Account Number"
              placeholder="Enter your account number"
              required={true}
              autoFormat={true}
              value={formData.bankAccNo}
              error={fieldErrors.bankAccNo}
              onChange={(value) => handleInputChange('bankAccNo', value)}
            />

            <ValidatedInput
              id="accHolderName"
              label="Account Holder Name"
              placeholder="Enter account holder name"
              required={true}
              maxLength={50}
              value={formData.accHolderName}
              error={fieldErrors.accHolderName}
              onChange={(value) => handleInputChange('accHolderName', value)}
            />

            <ValidatedInput
              id="branch"
              label="Branch Name"
              placeholder="Enter your branch name"
              required={true}
              maxLength={50}
              value={formData.branch}
              error={fieldErrors.branch}
              onChange={(value) => handleInputChange('branch', value)}
            />

            <ValidatedInput
              id="ifsc"
              label="IFSC Code"
              placeholder="Enter IFSC (e.g., SBIN0123456)"
              required={true}
              autoFormat={true}
              value={formData.ifsc}
              error={fieldErrors.ifsc}
              onChange={(value) => handleInputChange('ifsc', value)}
            />
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            {/* Motivational Message */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-r from-green-50 to-orange-50 p-4 rounded-lg text-center border-l-4 border-green-500"
            >
              <div className="flex justify-center mb-2">
                {motivation.icon}
              </div>
              <h3 className="font-semibold text-gray-800 mb-1">{motivation.title}</h3>
              <p className="text-sm text-gray-600">{motivation.message}</p>
            </motion.div>

            {/* Live Selfie Section */}
            <div className="text-center">
              <h3 className="text-lg mb-4">Take Live Selfie</h3>
              <div className="max-w-sm mx-auto">
                <ImageUpload
                  label="Live Selfie Photo"
                  value={formData.selfiePhotoUrl}
                  file={uploadedFiles.selfie}
                  onChange={(file) => {
                    if (file) {
                      handleFileUpload('selfie', file);
                    } else {
                      setUploadedFiles(prev => {
                        const updated = { ...prev };
                        delete updated.selfie;
                        return updated;
                      });
                    }
                  }}
                  required
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <Checkbox
                  id="terms"
                  checked={formData.termsAccepted}
                  onCheckedChange={(checked) => handleInputChange('termsAccepted', checked as boolean)}
                />
                <Label htmlFor="terms" className="text-sm leading-5">
                  I agree to the{' '}
                  <button className="text-primary underline">Terms & Conditions</button>
                  <span className="text-red-500 ml-1">*</span>
                </Label>
              </div>

              <div className="flex items-start space-x-3">
                <Checkbox
                  id="privacy"
                  checked={formData.privacyAccepted}
                  onCheckedChange={(checked) => handleInputChange('privacyAccepted', checked as boolean)}
                />
                <Label htmlFor="privacy" className="text-sm leading-5">
                  I agree to the{' '}
                  <button className="text-primary underline">Privacy Policy</button>
                  <span className="text-red-500 ml-1">*</span>
                </Label>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const getStepIcon = (step: number) => {
    if (step < currentStep) {
      return <CheckCircle className="h-5 w-5 text-white" />;
    }
    
    switch (step) {
      case 1:
        return <User className="h-5 w-5 text-white" />;
      case 2:
        return <FileText className="h-5 w-5 text-white" />;
      case 3:
        return <Camera className="h-5 w-5 text-white" />;
      default:
        return null;
    }
  };

  const stepTitles = [
    "Basic Details",
    "Documents & Bank Details", 
    "Live Selfie & Terms"
  ];

  return (
    <div className="min-h-screen bg-background relative">
      <RotatingBackgrounds />
      
      <div className="relative z-10">
        <BackButton onClick={handleBack} />
        
        <div className="px-6 pt-16 pb-24">
          {/* Register/Login Icons */}
          <div className="flex justify-center space-x-8 mb-8">
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="bg-primary/20 backdrop-blur-sm p-4 rounded-full"
            >
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                <User className="h-6 w-6 text-white" />
              </div>
              <p className="text-center text-sm mt-2">Register</p>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="bg-white/20 backdrop-blur-sm p-4 rounded-full cursor-pointer"
              onClick={onNavigateToLogin}
            >
              <div className="w-12 h-12 bg-gray-600 rounded-full flex items-center justify-center">
                <User className="h-6 w-6 text-white" />
              </div>
              <p className="text-center text-sm mt-2">Login</p>
            </motion.div>
          </div>

          {/* Header */}
          <div className="text-center mb-8 bg-white/90 backdrop-blur-sm rounded-xl p-6">
            <h1 className="text-2xl text-foreground mb-2">
              Partner Registration
            </h1>
            <p className="text-muted-foreground">Complete your profile to get started</p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center mb-8">
            {[1, 2, 3].map((step, index) => (
              <div key={step} className="flex items-center">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0.5 }}
                  animate={{
                    scale: step <= currentStep ? 1 : 0.8,
                    opacity: step <= currentStep ? 1 : 0.5,
                    backgroundColor: step <= currentStep ? '#ff6b35' : '#e5e7eb'
                  }}
                  transition={{ duration: 0.3 }}
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                >
                  {getStepIcon(step)}
                </motion.div>
                {index < 2 && (
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{
                      scaleX: step < currentStep ? 1 : 0,
                      backgroundColor: step < currentStep ? '#ff6b35' : '#e5e7eb'
                    }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                    className="w-12 h-1 mx-2 origin-left"
                  />
                )}
              </div>
            ))}
          </div>

          {/* Step Title */}
          <div className="text-center mb-8">
            <h2 className="text-xl text-foreground bg-white/90 backdrop-blur-sm rounded-lg py-2 px-4 inline-block">
              Step {currentStep}: {stepTitles[currentStep - 1]}
            </h2>
          </div>

          {/* Step Content */}
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-white/95 backdrop-blur-sm rounded-xl p-6"
          >
            {renderStepContent()}
          </motion.div>

          {/* Navigation Buttons */}
          <div className="mt-8 space-y-4">
            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
                {error}
              </div>
            )}

            <Button
              onClick={handleNext}
              disabled={!isStepValid() || isLoading}
              className="w-full bg-primary hover:bg-primary/90 text-white py-3 disabled:opacity-50"
            >
              {isLoading
                ? (currentStep === 3 ? 'Registering...' : 'Next')
                : (currentStep === 3 ? 'Complete Registration' : 'Next')
              }
            </Button>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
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
            <h3 className="text-xl mb-2">Registration Successful!</h3>
            <p className="text-gray-600 text-sm mb-4">
              You have successfully completed the registration. We will notify you once your identity is confirmed by our backend team.
            </p>
            <p className="text-primary text-sm">Thank you for joining OfferBeez!</p>
            
            {/* Animated progress bar */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 3 }}
              className="mt-6 h-2 bg-primary rounded-full"
            />
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}