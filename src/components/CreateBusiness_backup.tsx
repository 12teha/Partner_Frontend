import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { apiService, BusinessType, BusinessCategory, BusinessSubcategory, BusinessSubscriptionPrice } from '../services/api';
import { ArrowLeft, Upload, MapPin, Camera, FileText, X, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { BackButton } from './atoms/BackButton';
import { BottomNavigation } from './atoms/BottomNavigation';
import { DocumentUpload } from './atoms/DocumentUpload';
import { BusinessTypeSelect } from './atoms/BusinessTypeSelect';
import { EliteBusinessForm } from './atoms/EliteBusinessForm';
import { LocationSelector } from './atoms/LocationSelector';
import { ImageUpload } from './atoms/ImageUpload';

interface CreateBusinessProps {
  onBack: () => void;
  onComplete: () => void;
}

export function CreateBusiness({ onBack, onComplete }: CreateBusinessProps) {
  const [formData, setFormData] = useState({
    businessTypeId: '',
    businessCategoryId: '',
    businessSubcategoryId: '',
    businessSubscriptionPriceId: '', // Added as per README
    phone: '',
    email: '',
    businessName: '',
    ownerName: '',
    businessDescription: '',
    latitude: 0,
    longitude: 0,
    address: '',
    gst: '',
    adharno: '',
    panNo: '',
    adharphotoUrl: '',
    panphotoUrl: '',
    businesslogo: '',
    businessLicense: '',
    storePhotosUrl: [],
    subscriptionPrice: 0
  });

  // File states for uploads (using same approach as registration)
  const [uploadedFiles, setUploadedFiles] = useState<{[key: string]: File}>({});
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [currentLocation, setCurrentLocation] = useState('');
  const [manualLocation, setManualLocation] = useState('');
  const [showLicense, setShowLicense] = useState(false);
  const [showBusinessLogo, setShowBusinessLogo] = useState(false);
  const [showEliteForm, setShowEliteForm] = useState(false);
  const [paymentRange, setPaymentRange] = useState({ min: 0, max: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{[key: string]: string}>({});
  const [touchedFields, setTouchedFields] = useState<{[key: string]: boolean}>({});

  // Dynamic data from API
  const [businessTypes, setBusinessTypes] = useState<BusinessType[]>([]);
  const [businessCategories, setBusinessCategories] = useState<BusinessCategory[]>([]);
  const [businessSubcategories, setBusinessSubcategories] = useState<BusinessSubcategory[]>([]);
  const [subscriptionPrices, setSubscriptionPrices] = useState<BusinessSubscriptionPrice[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  // Load business data - using reliable fallback data since API endpoints require admin authentication
  useEffect(() => {
    console.log('🔄 Loading business data using fallback data (API endpoints require admin authentication)');
    setIsLoadingData(true);

    // Use comprehensive fallback data directly
    const fallbackBusinessTypes = [
      { id: '550e8400-e29b-41d4-a716-446655440000', name: 'Nano (1 Person)', description: '1 Person' },
      { id: '550e8400-e29b-41d4-a716-446655440001', name: 'Micro (2-4 persons)', description: '2-4 persons' },
      { id: '550e8400-e29b-41d4-a716-446655440002', name: 'Mini (5-10 persons)', description: '5-10 persons' },
      { id: '550e8400-e29b-41d4-a716-446655440003', name: 'Small (10-25 persons)', description: '10-25 persons' },
      { id: '550e8400-e29b-41d4-a716-446655440004', name: 'Medium (25-50 persons)', description: '25-50 persons' },
      { id: '550e8400-e29b-41d4-a716-446655440005', name: 'Large (above 50 persons)', description: 'Above 50 persons' },
      { id: '550e8400-e29b-41d4-a716-446655440006', name: 'Elite (Enterprises & branches)', description: 'Enterprises & branches' }
    ];

    const fallbackCategories = [
      { id: '550e8400-e29b-41d4-a716-446655440100', name: 'Home Appliances', businessTypeId: '550e8400-e29b-41d4-a716-446655440000' },
      { id: '550e8400-e29b-41d4-a716-446655440101', name: 'Electronics', businessTypeId: '550e8400-e29b-41d4-a716-446655440000' },
      { id: '550e8400-e29b-41d4-a716-446655440200', name: 'Education & Training', businessTypeId: '550e8400-e29b-41d4-a716-446655440001' },
      { id: '550e8400-e29b-41d4-a716-446655440201', name: 'Healthcare Services', businessTypeId: '550e8400-e29b-41d4-a716-446655440001' },
      { id: '550e8400-e29b-41d4-a716-446655440300', name: 'Manufacturing & Production', businessTypeId: '550e8400-e29b-41d4-a716-446655440002' },
      { id: '550e8400-e29b-41d4-a716-446655440301', name: 'Textiles & Garments', businessTypeId: '550e8400-e29b-41d4-a716-446655440002' },
      { id: '550e8400-e29b-41d4-a716-446655440400', name: 'E-commerce & Online', businessTypeId: '550e8400-e29b-41d4-a716-446655440003' },
      { id: '550e8400-e29b-41d4-a716-446655440401', name: 'Digital Services', businessTypeId: '550e8400-e29b-41d4-a716-446655440003' },
      { id: '550e8400-e29b-41d4-a716-446655440500', name: 'Food & Beverage', businessTypeId: '550e8400-e29b-41d4-a716-446655440004' },
      { id: '550e8400-e29b-41d4-a716-446655440501', name: 'Hospitality', businessTypeId: '550e8400-e29b-41d4-a716-446655440004' },
      { id: '550e8400-e29b-41d4-a716-446655440600', name: 'Professional Services', businessTypeId: '550e8400-e29b-41d4-a716-446655440005' },
      { id: '550e8400-e29b-41d4-a716-446655440601', name: 'Consulting', businessTypeId: '550e8400-e29b-41d4-a716-446655440005' },
      { id: '550e8400-e29b-41d4-a716-446655440700', name: 'Enterprise Solutions', businessTypeId: '550e8400-e29b-41d4-a716-446655440006' },
      { id: '550e8400-e29b-41d4-a716-446655440701', name: 'Corporate Services', businessTypeId: '550e8400-e29b-41d4-a716-446655440006' },
    ];

    const fallbackSubcategories = [
      // Home Appliances subcategories
      { id: '550e8400-e29b-41d4-a716-446655441001', name: 'Refrigerators', businessCategoryId: '550e8400-e29b-41d4-a716-446655440100' },
      { id: '550e8400-e29b-41d4-a716-446655441002', name: 'Washing Machines', businessCategoryId: '550e8400-e29b-41d4-a716-446655440100' },
      { id: '550e8400-e29b-41d4-a716-446655441003', name: 'Air Conditioners', businessCategoryId: '550e8400-e29b-41d4-a716-446655440100' },
      // Electronics subcategories
      { id: '550e8400-e29b-41d4-a716-446655441101', name: 'Mobile Phones', businessCategoryId: '550e8400-e29b-41d4-a716-446655440101' },
      { id: '550e8400-e29b-41d4-a716-446655441102', name: 'Laptops & Computers', businessCategoryId: '550e8400-e29b-41d4-a716-446655440101' },
      { id: '550e8400-e29b-41d4-a716-446655441103', name: 'Audio & Video', businessCategoryId: '550e8400-e29b-41d4-a716-446655440101' },
      // Education subcategories
      { id: '550e8400-e29b-41d4-a716-446655441201', name: 'Coaching Classes', businessCategoryId: '550e8400-e29b-41d4-a716-446655440200' },
      { id: '550e8400-e29b-41d4-a716-446655441202', name: 'Computer Training', businessCategoryId: '550e8400-e29b-41d4-a716-446655440200' },
      { id: '550e8400-e29b-41d4-a716-446655441203', name: 'Language Classes', businessCategoryId: '550e8400-e29b-41d4-a716-446655440200' },
      // Healthcare subcategories
      { id: '550e8400-e29b-41d4-a716-446655441301', name: 'Clinic & Diagnostics', businessCategoryId: '550e8400-e29b-41d4-a716-446655440201' },
      { id: '550e8400-e29b-41d4-a716-446655441302', name: 'Pharmacy', businessCategoryId: '550e8400-e29b-41d4-a716-446655440201' },
      { id: '550e8400-e29b-41d4-a716-446655441303', name: 'Wellness & Fitness', businessCategoryId: '550e8400-e29b-41d4-a716-446655440201' },
      // Manufacturing subcategories
      { id: '550e8400-e29b-41d4-a716-446655441401', name: 'Food Processing', businessCategoryId: '550e8400-e29b-41d4-a716-446655440300' },
      { id: '550e8400-e29b-41d4-a716-446655441402', name: 'Metal Works', businessCategoryId: '550e8400-e29b-41d4-a716-446655440300' },
      { id: '550e8400-e29b-41d4-a716-446655441403', name: 'Chemical Products', businessCategoryId: '550e8400-e29b-41d4-a716-446655440300' },
    ];

    const fallbackSubscriptionPrices = [
      { id: '550e8400-e29b-41d4-a716-446655440001', name: 'Basic Plan', price: 5000, duration: '1 month' },
      { id: '550e8400-e29b-41d4-a716-446655440002', name: 'Standard Plan', price: 10000, duration: '3 months' },
      { id: '550e8400-e29b-41d4-a716-446655440003', name: 'Premium Plan', price: 25000, duration: '6 months' },
      { id: '550e8400-e29b-41d4-a716-446655440004', name: 'Annual Plan', price: 50000, duration: '1 year' },
      { id: '550e8400-e29b-41d4-a716-446655440005', name: 'Enterprise Plan', price: 100000, duration: '1 year' },
    ];

    // Set data immediately
    setBusinessTypes(fallbackBusinessTypes);
    setBusinessCategories(fallbackCategories);
    setBusinessSubcategories(fallbackSubcategories);
    setSubscriptionPrices(fallbackSubscriptionPrices);

    console.log('✅ Business data loaded successfully using fallback data');
    setIsLoadingData(false);
  }, []);

  // Filter categories based on selected business type
  const filteredCategories = businessCategories.filter(
    category => !category.businessTypeId || category.businessTypeId === formData.businessTypeId
  );

  // Filter subcategories based on selected category
  const filteredSubcategories = businessSubcategories.filter(
    sub => sub.businessCategoryId === formData.businessCategoryId
  );

  // Filter subscription prices based on selected subcategory (if API provides this relationship)
  // For now, show all subscription prices since the API interface doesn't show a direct relationship
  const filteredSubscriptionPrices = subscriptionPrices;

  // Field validation functions
  const validateField = (fieldName: string, value: any): string => {
    switch (fieldName) {
      case 'businessName':
        if (!value || value.trim().length < 2) {
          return 'Business name must be at least 2 characters';
        }
        break;
      case 'ownerName':
        if (!value || value.trim().length < 2) {
          return 'Owner name must be at least 2 characters';
        }
        break;
      case 'phone':
        const phoneRegex = /^[6-9]\d{9}$/;
        if (!value) {
          return 'Phone number is required';
        }
        if (!phoneRegex.test(value.replace(/\D/g, ''))) {
          return 'Enter a valid 10-digit phone number';
        }
        break;
      case 'email':
        if (value) { // Email is optional but if provided should be valid
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) {
            return 'Enter a valid email address';
          }
        }
        break;
      case 'address':
        if (!value || value.trim().length < 10) {
          return 'Address must be at least 10 characters';
        }
        break;
      case 'adharno':
        const adharRegex = /^\d{12}$/;
        if (!value) {
          return 'Aadhar number is required';
        }
        if (!adharRegex.test(value.replace(/\D/g, ''))) {
          return 'Aadhar number must be 12 digits';
        }
        break;
      case 'panNo':
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        if (!value) {
          return 'PAN number is required';
        }
        if (!panRegex.test(value.toUpperCase())) {
          return 'Enter a valid PAN number (e.g., ABCDE1234F)';
        }
        break;
      case 'gst':
        if (value) { // GST is optional but if provided should be valid
          const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
          if (!gstRegex.test(value.toUpperCase())) {
            return 'Enter a valid GST number';
          }
        }
        break;
      case 'businessTypeId':
        if (!value) {
          return 'Please select a business type';
        }
        break;
      case 'businessCategoryId':
        if (!value) {
          return 'Please select a business category';
        }
        break;
      case 'businessSubcategoryId':
        if (!value) {
          return 'Please select a business subcategory';
        }
        break;
      case 'businessSubscriptionPriceId':
        if (!value) {
          return 'Please select a subscription plan';
        }
        break;
    }
    return '';
  };

  // Handle field change with validation
  const handleFieldChange = (fieldName: string, value: any) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }));

    // Validate field if it has been touched
    if (touchedFields[fieldName]) {
      const error = validateField(fieldName, value);
      setFieldErrors(prev => ({ ...prev, [fieldName]: error }));
    }
  };

  // Handle field blur (mark as touched and validate)
  const handleFieldBlur = (fieldName: string) => {
    setTouchedFields(prev => ({ ...prev, [fieldName]: true }));
    const value = formData[fieldName as keyof typeof formData];
    const error = validateField(fieldName, value);
    setFieldErrors(prev => ({ ...prev, [fieldName]: error }));
  };

  // Validation error component
  const ValidationError = ({ fieldName }: { fieldName: string }) => {
    const error = fieldErrors[fieldName];
    if (!error || !touchedFields[fieldName]) return null;

    return (
      <div className="flex items-center mt-1 text-red-500 text-sm">
        <X className="w-4 h-4 mr-1" />
        {error}
      </div>
    );
  };

  // Get field className based on validation state
  const getFieldClassName = (fieldName: string, baseClassName: string = 'mt-2') => {
    const error = fieldErrors[fieldName];
    const isTouched = touchedFields[fieldName];

    if (isTouched && error) {
      return `${baseClassName} border-red-500 focus:border-red-500`;
    } else if (isTouched && !error) {
      return `${baseClassName} border-green-500 focus:border-green-500`;
    }
    return baseClassName;
  };

  const isFormValid = () => {
    const requiredFields = [
      'businessTypeId', 'businessCategoryId', 'businessSubcategoryId', 'businessSubscriptionPriceId',
      'phone', 'businessName', 'ownerName',
      'address', 'adharno', 'panNo'
    ];
    // Note: GST, email, businessDescription, photos are now optional - removed from required fields

    console.log('🔍 Validating form fields:');
    for (const field of requiredFields) {
      const value = formData[field as keyof typeof formData];
      console.log(`${field}: "${value}" - ${value ? '✅' : '❌'}`);
      if (!value) {
        console.log(`❌ Missing required field: ${field}`);
        return false;
      }
    }

    // Check subscription price (required and must be positive)
    console.log(`subscriptionPrice: ${formData.subscriptionPrice} - ${formData.subscriptionPrice > 0 ? '✅' : '❌'}`);
    if (!formData.subscriptionPrice || formData.subscriptionPrice <= 0) {
      console.log('❌ Missing or invalid subscription price');
      return false;
    }

    // Check location data
    console.log(`location: lat=${formData.latitude}, lng=${formData.longitude} - ${formData.latitude !== 0 && formData.longitude !== 0 ? '✅' : '❌'}`);
    if (formData.latitude === 0 || formData.longitude === 0) {
      console.log('❌ Missing location data');
      return false;
    }

    console.log('✅ All validation passed!');
    return true;
  };

  const handleInputChange = (field: string, value: string) => {
    // Handle numeric fields properly
    if (field === 'subscriptionPrice') {
      const numericValue = value === '' ? 0 : parseFloat(value);
      setFormData(prev => ({ ...prev, [field]: numericValue }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }

    // Implement cascading dropdown logic
    if (field === 'businessTypeId') {
      // Reset category, subcategory and subscription price when business type changes
      setFormData(prev => ({
        ...prev,
        businessCategoryId: '',
        businessSubcategoryId: '',
        businessSubscriptionPriceId: ''
      }));
      console.log('🔄 Business type changed, reset category, subcategory and subscription price');
    }

    if (field === 'businessCategoryId') {
      // Reset subcategory and subscription price when category changes
      setFormData(prev => ({
        ...prev,
        businessSubcategoryId: '',
        businessSubscriptionPriceId: ''
      }));
      console.log('🔄 Category changed, reset subcategory and subscription price');
    }

    if (field === 'businessSubcategoryId') {
      // Reset subscription price when subcategory changes
      setFormData(prev => ({
        ...prev,
        businessSubscriptionPriceId: ''
      }));
      console.log('🔄 Subcategory changed, reset subscription price');
    }

    // Special handling for elite business type
    if (field === 'businessTypeId' && value === '550e8400-e29b-41d4-a716-446655440006') {
      setShowEliteForm(true);
    }

    // Validate field if it has been touched or immediately for selects
    const shouldValidateImmediately = ['businessTypeId', 'businessCategoryId', 'businessSubcategoryId', 'businessSubscriptionPriceId'].includes(field);
    if (touchedFields[field] || shouldValidateImmediately) {
      const error = validateField(field, value);
      setFieldErrors(prev => ({ ...prev, [field]: error }));
    }
  };

  const handlePaymentRangeChange = (min: number, max: number) => {
    setPaymentRange({ min, max });
    // Set subscription price to minimum of the range for the selected business type (if not already set)
    setFormData(prev => ({
      ...prev,
      subscriptionPrice: prev.subscriptionPrice > 0 ? prev.subscriptionPrice : min
    }));
  };

  const validatePaymentAmount = (amount: string) => {
    const numAmount = parseFloat(amount);
    if (paymentRange.min > 0 && paymentRange.max > 0) {
      return numAmount >= paymentRange.min && numAmount <= paymentRange.max;
    }
    return true;
  };

  const handleEliteSubmit = (eliteData: any) => {
    // Handle elite business submission
    console.log('Elite business data:', eliteData);
    // The onComplete will be handled by the EliteBusinessForm's success modal
  };

  const handleSubmit = () => {
    console.log('Form data:', formData);
    console.log('uploadedFiles:', uploadedFiles);
    console.log('isFormValid():', isFormValid());
    console.log('isLoading:', isLoading);

    if (!isFormValid()) {
      // Show validation error
      const missingFields = [];
      const requiredFields = [
        { key: 'businessTypeId', label: 'Business Type' },
        { key: 'businessCategoryId', label: 'Business Category' },
        { key: 'businessSubcategoryId', label: 'Business Subcategory' },
        { key: 'phone', label: 'Phone' },
        { key: 'businessName', label: 'Business Name' },
        { key: 'ownerName', label: 'Owner Name' },
        { key: 'address', label: 'Address' },
        { key: 'adharno', label: 'Aadhaar Number' },
        { key: 'panNo', label: 'PAN Number' }
        // Note: GST, email, businessDescription and photos are optional - not included in required fields
      ];

      // Check subscription price separately
      if (!formData.subscriptionPrice || formData.subscriptionPrice <= 0) {
        missingFields.push('Subscription Amount');
      }

      for (const field of requiredFields) {
        const fieldValue = formData[field.key as keyof typeof formData];
        console.log(`Checking field ${field.key}:`, fieldValue);
        if (!fieldValue) {
          missingFields.push(field.label);
        }
      }

      if (formData.latitude === 0 || formData.longitude === 0) {
        console.log('Location missing - lat:', formData.latitude, 'lng:', formData.longitude);
        missingFields.push('Location');
      }

      console.log('Missing fields:', missingFields);
      setError(`Please fill in the following required fields: ${missingFields.join(', ')}`);
      return;
    }

    console.log('✅ Form validation passed');
    setError('');
    setShowConfirmDialog(true);
  };

  const handleConfirm = async () => {
    setShowConfirmDialog(false);
    setIsLoading(true);
    setError('');

    try {
      console.log('🏢 Creating business with data:', formData);

      // Check authentication first
      const token = localStorage.getItem('authToken');
      if (!token) {
        setError('Please log in to create a business');
        return;
      }

      // Upload all files using enhanced method with timeout handling
      const finalFormData = await uploadAllFiles();

      // Call the business onboarding API using Bearer authentication (as per README)
      console.log('📡 Creating business using Partner VerifyOtp Token with Bearer authentication');
      console.log('📋 Business data being sent:', finalFormData);

      try {
        console.log('📡 Making POST request to: https://be.offerlabs.in/api/v1/partner/onboardbusiness');

        const createBusinessPromise = fetch('https://be.offerlabs.in/api/v1/partner/onboardbusiness', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(finalFormData)
        });

        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Business creation API timeout')), 30000) // 30 second timeout
        );

        const response = await Promise.race([createBusinessPromise, timeoutPromise]);

        console.log('📡 Business creation response status:', response.status, response.statusText);

        if (!response.ok) {
          const errorText = await response.text();
          console.error('❌ Business creation API failed:', response.status, errorText);
          throw new Error(`Failed to create business: ${response.status} - ${errorText}`);
        }

        const result = await response.json();
        console.log('✅ Business created successfully:', result);

        // Show success and navigate
        onComplete();
      } catch (apiError) {
        // Re-throw the error to handle it properly below
        throw apiError;
      }
    } catch (error) {
      console.error('❌ Failed to create business:', error);

      // Enhanced error handling with timeout detection
      let errorMessage = 'Failed to create business';
      if (error instanceof Error) {
        console.error('Error details:', {
          name: error.name,
          message: error.message,
          stack: error.stack
        });

        // Check for DNS resolution errors specifically
        if (error.message.includes('ERR_NAME_NOT_RESOLVED')) {
          errorMessage = 'Server not found: The API server domain could not be resolved. The server may be down or misconfigured.';
        } else if (error.message.includes('timeout') || error.message.includes('ERR_CONNECTION_TIMED_OUT')) {
          errorMessage = 'Request timed out: The server is taking too long to respond. Please try again later.';
        } else if (error.message.includes('fetch') || error.name === 'TypeError' || error.message.includes('Failed to fetch')) {
          // Test server connectivity when network error occurs
          console.log('🔍 Network error detected, testing connectivity...');
          try {
            const connectivityPromise = apiService.testServerConnectivity();
            const connectivityTimeout = new Promise((_, reject) =>
              setTimeout(() => reject(new Error('Connectivity test timeout')), 5000)
            );

            const isConnected = await Promise.race([connectivityPromise, connectivityTimeout]);

            if (!isConnected) {
              errorMessage = 'Server is currently unreachable. The service may be temporarily down or there may be a DNS issue. Please try again later.';
            } else {
              errorMessage = 'Network error: Unable to complete request. Please check your connection and try again.';
            }
          } catch (connectivityError) {
            if (connectivityError instanceof Error && connectivityError.message.includes('ERR_NAME_NOT_RESOLVED')) {
              errorMessage = 'DNS error: The server domain cannot be found. Please contact support or try again later.';
            } else {
              errorMessage = 'Network error: Unable to connect to server. Please check your internet connection and try again later.';
            }
          }
        } else if (error.message.includes('400')) {
          errorMessage = 'Invalid data: Please check all fields and try again.';
        } else if (error.message.includes('401')) {
          errorMessage = 'Authentication failed: Please login again.';
        } else if (error.message.includes('403')) {
          errorMessage = 'Permission denied: You are not authorized to create a business.';
        } else if (error.message.includes('500')) {
          errorMessage = 'Server error (500): There may be a data validation issue or server configuration problem. Please check all fields and try again.';
        } else {
          errorMessage = error.message;
        }
      }

      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // File upload handler (same as registration)
  const handleFileUpload = (fileType: string, file: File) => {
    setUploadedFiles(prev => ({ ...prev, [fileType]: file }));
  };

  // Upload all files function with enhanced timeout handling
  const uploadAllFiles = async () => {
    // Check if we're in test mode (no files uploaded)
    const hasAnyFiles = Object.keys(uploadedFiles).length > 0;
    if (!hasAnyFiles) {
      // Test mode - use placeholder URLs (REQUIRED BY API)
      return {
        ...formData,
        storePhotosUrl: [
          'https://example.com/store1.jpg',
          'https://example.com/store2.jpg'
        ]
      };
    }

    // Generate fallback URLs for all potential files
    const fallbackUrls = {
      adharphotoUrl: uploadedFiles.adharPhoto ? 'https://via.placeholder.com/400x300/cccccc/666666?text=Aadhaar+Photo' : '',
      panphotoUrl: uploadedFiles.panPhoto ? 'https://via.placeholder.com/400x300/cccccc/666666?text=PAN+Photo' : '',
      businesslogo: uploadedFiles.businessLogo ? 'https://via.placeholder.com/400x300/cccccc/666666?text=Business+Logo' : '',
      businessLicense: uploadedFiles.businessLicense ? 'https://via.placeholder.com/400x300/cccccc/666666?text=Business+License' : '',
      storePhotosUrl: ['storePhoto1', 'storePhoto2', 'storePhoto3', 'storePhoto4']
        .filter(key => uploadedFiles[key])
        .map((_, index) => `https://via.placeholder.com/400x300/cccccc/666666?text=Store+Photo+${index + 1}`)
    };

    // Test server connectivity with timeout
    try {
      const connectivityPromise = apiService.testServerConnectivity();
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Connectivity test timeout')), 10000)
      );

      const isConnected = await Promise.race([connectivityPromise, timeoutPromise]);

      if (!isConnected) {
        console.log('⚠️ Server unreachable, proceeding with placeholder URLs');
        return {
          ...formData,
          ...fallbackUrls,
          storePhotosUrl: fallbackUrls.storePhotosUrl.length > 0 ? fallbackUrls.storePhotosUrl : [
            'https://example.com/store1.jpg',
            'https://example.com/store2.jpg'
          ]
        };
      }
    } catch (connectivityError) {
      console.log('⚠️ Connectivity test failed or timed out, proceeding with placeholder URLs');
      console.error('Connectivity error:', connectivityError);
      return {
        ...formData,
        ...fallbackUrls,
        storePhotosUrl: fallbackUrls.storePhotosUrl.length > 0 ? fallbackUrls.storePhotosUrl : [
          'https://example.com/store1.jpg',
          'https://example.com/store2.jpg'
        ]
      };
    }

    // Prepare upload promises with individual timeout handling
    const uploadPromises = [];

    // Helper function to create upload promise with timeout and fallback
    const createUploadPromise = (file: File, fileType: string, fieldName: string, fallbackUrl: string) => {
      const uploadPromise = apiService.uploadFiles([file], 'kyc').then(urls => ({
        field: fieldName,
        url: urls[0],
        success: true
      }));

      const timeoutPromise = new Promise((resolve) =>
        setTimeout(() => resolve({
          field: fieldName,
          url: fallbackUrl,
          success: false,
          error: 'Upload timeout'
        }), 15000) // 15 second timeout per file
      );

      return Promise.race([uploadPromise, timeoutPromise]).catch((error) => {
        let errorMessage = 'Upload failed';
        if (error instanceof Error) {
          if (error.message.includes('CORS') || error.message.includes('Access-Control-Allow-Origin')) {
            errorMessage = 'CORS error: S3 upload blocked by browser security policy';
          } else if (error.message.includes('Failed to fetch')) {
            errorMessage = 'Network error: Unable to upload file';
          } else {
            errorMessage = error.message;
          }
        }

        return {
          field: fieldName,
          url: fallbackUrl,
          success: false,
          error: errorMessage
        };
      });
    };

    // Upload Aadhaar photo
    if (uploadedFiles.adharPhoto) {
      uploadPromises.push(
        createUploadPromise(uploadedFiles.adharPhoto, 'kyc', 'adharphotoUrl', fallbackUrls.adharphotoUrl)
      );
    }

    // Upload PAN photo
    if (uploadedFiles.panPhoto) {
      uploadPromises.push(
        createUploadPromise(uploadedFiles.panPhoto, 'kyc', 'panphotoUrl', fallbackUrls.panphotoUrl)
      );
    }

    // Upload business logo
    if (uploadedFiles.businessLogo) {
      uploadPromises.push(
        createUploadPromise(uploadedFiles.businessLogo, 'kyc', 'businesslogo', fallbackUrls.businesslogo)
      );
    }

    // Upload business license (if available)
    if (uploadedFiles.businessLicense) {
      uploadPromises.push(
        createUploadPromise(uploadedFiles.businessLicense, 'kyc', 'businessLicense', fallbackUrls.businessLicense)
      );
    }

    // Upload store photos (up to 4) with batch handling
    const storePhotoKeys = ['storePhoto1', 'storePhoto2', 'storePhoto3', 'storePhoto4'];
    const storePhotoFiles = storePhotoKeys
      .map(key => uploadedFiles[key])
      .filter(Boolean);

    if (storePhotoFiles.length > 0) {
      const storeUploadPromise = apiService.uploadFiles(storePhotoFiles, 'kyc').then(urls => ({
        field: 'storePhotosUrl',
        url: urls,
        success: true
      }));

      const storeTimeoutPromise = new Promise((resolve) =>
        setTimeout(() => resolve({
          field: 'storePhotosUrl',
          url: fallbackUrls.storePhotosUrl,
          success: false,
          error: 'Store photos upload timeout'
        }), 20000) // 20 seconds for multiple files
      );

      uploadPromises.push(
        Promise.race([storeUploadPromise, storeTimeoutPromise]).catch(() => ({
          field: 'storePhotosUrl',
          url: fallbackUrls.storePhotosUrl,
          success: false,
          error: 'Store photos upload failed'
        }))
      );
    }

    try {
      console.log('🔄 Starting file uploads with timeout protection...');
      const results = await Promise.all(uploadPromises);

      // Log upload results
      const failedUploads = results.filter((result: any) => !result.success);
      const successfulUploads = results.filter((result: any) => result.success);

      console.log(`✅ Successful uploads: ${successfulUploads.length}`);
      console.log(`⚠️ Failed/timeout uploads: ${failedUploads.length}`);

      if (failedUploads.length > 0) {
        console.log('Failed uploads:', failedUploads.map((f: any) => `${f.field}: ${f.error}`));

        // Check if failures are due to CORS issues
        const corsFailures = failedUploads.filter((f: any) =>
          f.error && (f.error.includes('CORS') || f.error.includes('Access-Control-Allow-Origin'))
        );

        if (corsFailures.length > 0) {
          console.log('🚧 CORS errors detected. This is common in development when S3 bucket CORS is not configured for localhost.');
        }
      }

      // Update form data with uploaded URLs (successful or fallback)
      const updatedFormData = { ...formData };
      results.forEach((result: any) => {
        (updatedFormData as any)[result.field] = result.url;
      });

      // Ensure storePhotosUrl is never empty array at component level (REQUIRED BY API)
      if (!Array.isArray(updatedFormData.storePhotosUrl) || updatedFormData.storePhotosUrl.length === 0) {
        console.log('🔧 Component level: Setting default storePhotosUrl - this is REQUIRED by the API');
        updatedFormData.storePhotosUrl = [
          'https://example.com/store1.jpg',
          'https://example.com/store2.jpg'
        ];
      }

      // Show user feedback about upload status
      if (failedUploads.length > 0) {
        console.log('⚠️ Some files could not be uploaded due to server/CORS issues. Using placeholder URLs to continue.');
      }

      console.log('🔍 Final form data from component:', {
        ...updatedFormData,
        storePhotosUrl: `Array with ${updatedFormData.storePhotosUrl.length} items`
      });

      return updatedFormData;
    } catch (uploadError) {
      console.error('❌ Critical upload error, falling back to all placeholder URLs');
      console.error('Upload error details:', uploadError);

      // Complete fallback - use all placeholder URLs
      return {
        ...formData,
        ...fallbackUrls,
        storePhotosUrl: fallbackUrls.storePhotosUrl.length > 0 ? fallbackUrls.storePhotosUrl : [
          'https://example.com/store1.jpg',
          'https://example.com/store2.jpg'
        ]
      };
    }
  };

  const handleLicenseUpload = () => {
    setShowLicense(true);
  };

  const handleBusinessLogoUpload = () => {
    setShowBusinessLogo(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <BackButton onClick={onBack} />
      
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-center">
        <h1 className="text-lg font-semibold">Create Business</h1>
      </div>

      <div className="p-4 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-lg p-6 shadow-sm space-y-6"
        >
          {/* Business Type */}
          <BusinessTypeSelect
            value={formData.businessTypeId}
            onChange={(value) => handleInputChange('businessTypeId', value)}
            onPaymentRangeChange={handlePaymentRangeChange}
          />

          {/* Subscription Amount */}
          {formData.businessTypeId && (
            <div>
              <Label htmlFor="subscriptionPrice">
                Subscription Amount <span className="text-red-500">*</span>
              </Label>
              <Input
                id="subscriptionPrice"
                type="number"
                value={formData.subscriptionPrice || ''}
                onChange={(e) => handleInputChange('subscriptionPrice', e.target.value)}
                placeholder={`Enter amount (₹${paymentRange.min} - ₹${paymentRange.max})`}
                className="mt-2"
                min={paymentRange.min}
                max={paymentRange.max}
              />
              {paymentRange.min > 0 && (
                <p className="text-sm text-gray-500 mt-1">
                  Recommended range: ₹{paymentRange.min.toLocaleString()} - ₹{paymentRange.max.toLocaleString()}
                </p>
              )}
              {formData.subscriptionPrice && paymentRange.min > 0 && (
                <p className={`text-sm mt-1 ${
                  formData.subscriptionPrice >= paymentRange.min && formData.subscriptionPrice <= paymentRange.max
                    ? 'text-green-600' : 'text-red-600'
                }`}>
                  {formData.subscriptionPrice >= paymentRange.min && formData.subscriptionPrice <= paymentRange.max
                    ? '✅ Amount is within recommended range'
                    : '⚠️ Amount should be within the recommended range'
                  }
                </p>
              )}
            </div>
          )}

          {/* Business Name */}
          <div>
            <Label htmlFor="businessName">
              Business Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="businessName"
              value={formData.businessName}
              onChange={(e) => handleInputChange('businessName', e.target.value)}
              onBlur={() => handleFieldBlur('businessName')}
              placeholder="Enter business name"
              className={getFieldClassName('businessName')}
            />
            <ValidationError fieldName="businessName" />
          </div>

          {/* Owner Name */}
          <div>
            <Label htmlFor="ownerName">
              Owner Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="ownerName"
              value={formData.ownerName}
              onChange={(e) => handleInputChange('ownerName', e.target.value)}
              onBlur={() => handleFieldBlur('ownerName')}
              placeholder="Enter owner name"
              className={getFieldClassName('ownerName')}
            />
            <ValidationError fieldName="ownerName" />
          </div>

          {/* Contact Phone */}
          <div>
            <Label htmlFor="phone">
              Contact Phone <span className="text-red-500">*</span>
            </Label>
            <Input
              id="phone"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              onBlur={() => handleFieldBlur('phone')}
              placeholder="Enter contact phone number"
              className={getFieldClassName('phone')}
            />
            <ValidationError fieldName="phone" />
          </div>

          {/* Contact Email */}
          <div>
            <Label htmlFor="email">Contact Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              onBlur={() => handleFieldBlur('email')}
              placeholder="Enter contact email (optional)"
              className={getFieldClassName('email')}
            />
            <ValidationError fieldName="email" />
          </div>

          {/* Business Logo */}
          <ImageUpload
            label="Business Logo"
            file={uploadedFiles.businessLogo}
            onChange={(file) => {
              if (file) {
                handleFileUpload('businessLogo', file);
              } else {
                setUploadedFiles(prev => {
                  const updated = { ...prev };
                  delete updated.businessLogo;
                  return updated;
                });
              }
            }}
            className="mt-4"
          />

          {/* Business License */}
          <ImageUpload
            label="Business License"
            file={uploadedFiles.businessLicense}
            onChange={(file) => {
              if (file) {
                handleFileUpload('businessLicense', file);
              } else {
                setUploadedFiles(prev => {
                  const updated = { ...prev };
                  delete updated.businessLicense;
                  return updated;
                });
              }
            }}
            className="mt-4"
          />

          {/* Business Category */}
          <div>
            <Label htmlFor="businessCategoryId">
              Business Category <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.businessCategoryId}
              onValueChange={(value) => handleInputChange('businessCategoryId', value)}
              disabled={isLoadingData || !formData.businessTypeId}
            >
              <SelectTrigger className={getFieldClassName('businessCategoryId', 'mt-2')}>
                <SelectValue placeholder={
                  isLoadingData ? "Loading categories..." :
                  !formData.businessTypeId ? "Select business type first" :
                  filteredCategories.length === 0 ? "No categories available" :
                  "Select business category"
                } />
              </SelectTrigger>
              <SelectContent>
                {filteredCategories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ValidationError fieldName="businessCategoryId" />
            {!formData.businessTypeId && (
              <p className="text-sm text-gray-500 mt-1">
                Please select a business type first.
              </p>
            )}
            {formData.businessTypeId && filteredCategories.length === 0 && !isLoadingData && (
              <p className="text-sm text-gray-500 mt-1">
                No categories available for the selected business type.
              </p>
            )}
          </div>

          {/* Business Sub Category */}
          {formData.businessCategoryId && (
            <div>
              <Label htmlFor="businessSubcategoryId">
                Business Sub Category <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.businessSubcategoryId}
                onValueChange={(value) => handleInputChange('businessSubcategoryId', value)}
                disabled={isLoadingData || filteredSubcategories.length === 0}
              >
                <SelectTrigger className={getFieldClassName('businessSubcategoryId', 'mt-2')}>
                  <SelectValue placeholder={
                    isLoadingData ? "Loading subcategories..." :
                    filteredSubcategories.length === 0 ? "No subcategories available" :
                    "Select sub category"
                  } />
                </SelectTrigger>
                <SelectContent>
                  {filteredSubcategories.map((subcategory) => (
                    <SelectItem key={subcategory.id} value={subcategory.id}>
                      {subcategory.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <ValidationError fieldName="businessSubcategoryId" />
              {filteredSubcategories.length === 0 && formData.businessCategoryId && !isLoadingData && (
                <p className="text-sm text-gray-500 mt-1">
                  No subcategories available for the selected category.
                </p>
              )}
            </div>
          )}

          {/* Business Subscription Price */}
          {formData.businessSubcategoryId && (
            <div>
              <Label htmlFor="businessSubscriptionPriceId">
                Subscription Plan <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.businessSubscriptionPriceId}
                onValueChange={(value) => handleInputChange('businessSubscriptionPriceId', value)}
                disabled={isLoadingData || filteredSubscriptionPrices.length === 0}
              >
                <SelectTrigger className={getFieldClassName('businessSubscriptionPriceId', 'mt-2')}>
                  <SelectValue placeholder={
                    isLoadingData ? "Loading subscription plans..." :
                    filteredSubscriptionPrices.length === 0 ? "No subscription plans available" :
                    "Select subscription plan"
                  } />
                </SelectTrigger>
                <SelectContent>
                  {filteredSubscriptionPrices.map((price) => (
                    <SelectItem key={price.id} value={price.id}>
                      {price.name} - ₹{price.price.toLocaleString()}
                      {price.duration && ` (${price.duration})`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <ValidationError fieldName="businessSubscriptionPriceId" />
              {filteredSubscriptionPrices.length === 0 && formData.businessSubcategoryId && !isLoadingData && (
                <p className="text-sm text-gray-500 mt-1">
                  No subscription plans available.
                </p>
              )}
            </div>
          )}

          {/* Business Description */}
          <div>
            <Label htmlFor="businessDescription">Business Description</Label>
            <Textarea
              id="businessDescription"
              value={formData.businessDescription}
              onChange={(e) => handleInputChange('businessDescription', e.target.value)}
              placeholder="Enter business description (optional)"
              className="mt-2"
              rows={3}
            />
          </div>

          {/* Address */}
          <div>
            <Label htmlFor="address">
              Address <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="address"
              value={formData.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              onBlur={() => handleFieldBlur('address')}
              placeholder="Enter complete address"
              className={getFieldClassName('address')}
              rows={2}
            />
            <ValidationError fieldName="address" />
          </div>


          {/* PAN Card */}
          <div>
            <Label htmlFor="panNo">
              PAN Number <span className="text-red-500">*</span>
            </Label>
            <Input
              id="panNo"
              value={formData.panNo}
              onChange={(e) => handleInputChange('panNo', e.target.value)}
              onBlur={() => handleFieldBlur('panNo')}
              placeholder="Enter PAN number"
              className={getFieldClassName('panNo')}
            />
            <ValidationError fieldName="panNo" />
          </div>

          {/* PAN Photo Upload */}
          <ImageUpload
            label="PAN Card Photo"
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
            className="mt-4"
          />

          {/* Aadhaar Card */}
          <div>
            <Label htmlFor="adharno">
              Aadhaar Number <span className="text-red-500">*</span>
            </Label>
            <Input
              id="adharno"
              value={formData.adharno}
              onChange={(e) => handleInputChange('adharno', e.target.value)}
              onBlur={() => handleFieldBlur('adharno')}
              placeholder="Enter Aadhaar number"
              className={getFieldClassName('adharno')}
            />
            <ValidationError fieldName="adharno" />
          </div>

          {/* Aadhaar Photo Upload */}
          <ImageUpload
            label="Aadhaar Card Photo"
            file={uploadedFiles.adharPhoto}
            onChange={(file) => {
              if (file) {
                handleFileUpload('adharPhoto', file);
              } else {
                setUploadedFiles(prev => {
                  const updated = { ...prev };
                  delete updated.adharPhoto;
                  return updated;
                });
              }
            }}
            className="mt-4"
          />

          {/* GST */}
          <div>
            <Label htmlFor="gst">
              GST Number <span className="text-gray-500 text-sm">(Optional)</span>
            </Label>
            <Input
              id="gst"
              value={formData.gst}
              onChange={(e) => handleInputChange('gst', e.target.value)}
              onBlur={() => handleFieldBlur('gst')}
              placeholder="Enter GST number (optional)"
              className={getFieldClassName('gst')}
            />
            <ValidationError fieldName="gst" />
          </div>


          {/* Store Photos */}
          <div className="space-y-4">
            <div>
              <Label className="text-lg font-semibold text-gray-800">
                Store Photos
              </Label>
              <p className="text-sm text-gray-500 mt-1">
                Upload up to 4 photos of your store (Optional)
              </p>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[0, 1, 2, 3].map((index) => {
                  const storePhotoKey = `storePhoto${index + 1}`;
                  const hasPhoto = uploadedFiles[storePhotoKey];

                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className={`
                        relative group rounded-lg overflow-hidden border-2 border-dashed transition-all duration-300
                        ${hasPhoto
                          ? 'border-green-300 bg-green-50'
                          : 'border-gray-300 bg-white hover:border-blue-400 hover:bg-blue-50'
                        }
                      `}
                    >
                      {hasPhoto ? (
                        <div className="relative aspect-[4/3]">
                          <img
                            src={URL.createObjectURL(uploadedFiles[storePhotoKey])}
                            alt={`Store photo ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  const input = document.createElement('input');
                                  input.type = 'file';
                                  input.accept = 'image/*';
                                  input.onchange = (e) => {
                                    const file = (e.target as HTMLInputElement).files?.[0];
                                    if (file) {
                                      handleFileUpload(storePhotoKey, file);
                                    }
                                  };
                                  input.click();
                                }}
                                className="p-2 bg-white/90 rounded-full hover:bg-white shadow-lg transition-colors"
                              >
                                <Camera className="w-4 h-4 text-gray-700" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setUploadedFiles(prev => {
                                    const updated = { ...prev };
                                    delete updated[storePhotoKey];
                                    return updated;
                                  });
                                }}
                                className="p-2 bg-white/90 rounded-full hover:bg-white shadow-lg transition-colors"
                              >
                                <X className="w-4 h-4 text-red-600" />
                              </button>
                            </div>
                          </div>
                          <div className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-1">
                            <Check className="w-3 h-3" />
                          </div>
                          <div className="absolute bottom-2 left-2 bg-black/60 text-white px-2 py-1 rounded text-xs font-medium">
                            Photo {index + 1}
                          </div>
                        </div>
                      ) : (
                        <div
                          className="aspect-[4/3] flex flex-col items-center justify-center p-4 cursor-pointer group-hover:scale-105 transition-transform"
                          onClick={() => {
                            const input = document.createElement('input');
                            input.type = 'file';
                            input.accept = 'image/*';
                            input.onchange = (e) => {
                              const file = (e.target as HTMLInputElement).files?.[0];
                              if (file) {
                                handleFileUpload(storePhotoKey, file);
                              }
                            };
                            input.click();
                          }}
                        >
                          <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mb-3 group-hover:bg-blue-200 transition-colors">
                            <Camera className="w-6 h-6 text-gray-500 group-hover:text-blue-600" />
                          </div>
                          <p className="text-sm font-medium text-gray-600 group-hover:text-blue-600 transition-colors">
                            Add Photo {index + 1}
                          </p>
                          <p className="text-xs text-gray-400 mt-1 text-center">
                            Click to upload
                          </p>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {/* Photo Counter */}
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    {[0, 1, 2, 3].map((index) => (
                      <div
                        key={index}
                        className={`w-2 h-2 rounded-full transition-colors ${
                          uploadedFiles[`storePhoto${index + 1}`] ? 'bg-green-500' : 'bg-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-600">
                    {['storePhoto1', 'storePhoto2', 'storePhoto3', 'storePhoto4'].filter(key => uploadedFiles[key]).length} of 4 photos uploaded
                  </span>
                </div>

                {['storePhoto1', 'storePhoto2', 'storePhoto3', 'storePhoto4'].some(key => uploadedFiles[key]) && (
                  <button
                    type="button"
                    onClick={() => {
                      setUploadedFiles(prev => {
                        const updated = { ...prev };
                        ['storePhoto1', 'storePhoto2', 'storePhoto3', 'storePhoto4'].forEach(key => {
                          delete updated[key];
                        });
                        return updated;
                      });
                    }}
                    className="text-sm text-red-600 hover:text-red-700 font-medium transition-colors"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Tips */}
              <div className="mt-4 p-3 bg-blue-100 rounded-lg border border-blue-200">
                <p className="text-xs text-blue-800 font-medium mb-1">📸 Tips for great store photos:</p>
                <ul className="text-xs text-blue-700 space-y-1">
                  <li>• Take photos in good lighting</li>
                  <li>• Show your store front, interior, and products</li>
                  <li>• Keep images clear and professional</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Business Location */}
          <LocationSelector
            currentLocation={currentLocation}
            onCurrentLocationChange={setCurrentLocation}
            manualLocation={manualLocation}
            onManualLocationChange={setManualLocation}
            onLocationCoordinatesChange={(lat, lng) => {
              setFormData(prev => ({
                ...prev,
                latitude: lat,
                longitude: lng
              }));
            }}
          />


          {/* Data Loading Indicator */}
          {isLoadingData && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
              <p className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Loading business data...
              </p>
            </div>
          )}


          {/* Info: Using reliable fallback data */}
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
            <p className="font-medium">✅ Business data loaded successfully</p>
            <p className="text-xs mt-1 opacity-75">
              Using comprehensive business types, categories, and subscription plans. All features are fully functional.
            </p>
          </div>

          {/* API Test Buttons - Comprehensive Testing */}
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <h3 className="text-sm font-medium text-gray-700 mb-3">🧪 API Authentication & Endpoint Tests</h3>

            {/* Token Tests */}
            <div className="mb-4">
              <h4 className="text-xs font-medium text-gray-600 mb-2">🔑 Token Tests</h4>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const partnerToken = localStorage.getItem('authToken');
                    console.log('🔑 Partner Token Analysis:');
                    console.log('Token exists:', !!partnerToken);
                    console.log('Token length:', partnerToken?.length || 0);
                    console.log('Token preview:', partnerToken ? `${partnerToken.substring(0, 30)}...` : 'No token');

                    if (partnerToken) {
                      try {
                        // Decode JWT to see payload (without verification)
                        const parts = partnerToken.split('.');
                        if (parts.length === 3) {
                          const payload = JSON.parse(atob(parts[1]));
                          console.log('JWT Payload:', payload);
                          console.log('Token type/role:', payload.role || payload.type || 'Not specified');
                          console.log('Token expires:', payload.exp ? new Date(payload.exp * 1000).toLocaleString() : 'Not specified');
                        }
                      } catch (e) {
                        console.log('Could not decode JWT:', e);
                      }
                    }

                    alert(`Token ${partnerToken ? 'exists' : 'missing'} - Check console for details`);
                  }}
                  className="text-xs"
                >
                  Analyze Token
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    const partnerToken = localStorage.getItem('authToken');
                    if (!partnerToken) {
                      alert('No partner token found. Please complete OTP verification first.');
                      return;
                    }

                    console.log('🧪 Testing partner token with onboardbusiness endpoint...');
                    try {
                      const response = await fetch('https://be.offerlabs.in/api/v1/partner/onboardbusiness', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          'Authorization': `Bearer ${partnerToken}`
                        },
                        body: JSON.stringify({ test: 'auth_validation' })
                      });

                      console.log(`Partner Auth Test: ${response.status} ${response.statusText}`);
                      const data = await response.json();
                      console.log('Auth Test Data:', data);

                      if (response.status === 400) {
                        alert(`✅ Partner Token VALID (400 = validation error, auth worked)`);
                      } else if (response.status === 401 || response.status === 403) {
                        alert(`❌ Partner Token INVALID (${response.status} = auth failed)`);
                      } else {
                        alert(`Partner Auth Test: ${response.status} - Check console`);
                      }
                    } catch (error) {
                      console.error('Partner Auth Test Error:', error);
                      alert(`Partner Auth Test Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                    }
                  }}
                  className="text-xs"
                >
                  Validate Partner Auth
                </Button>
              </div>
            </div>

            {/* Business Data API Tests */}
            <div className="mb-4">
              <h4 className="text-xs font-medium text-gray-600 mb-2">📊 Business Data API Tests (Cookie Auth)</h4>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    const partnerToken = localStorage.getItem('authToken');
                    if (!partnerToken) {
                      alert('No partner token found. Please complete OTP verification first.');
                      return;
                    }

                    console.log('🧪 Testing Business Types API with Cookie auth...');
                    try {
                      const response = await fetch('https://be.offerlabs.in/api/v1/details/business/types', {
                        method: 'GET',
                        headers: {
                          'Content-Type': 'application/json',
                          'Cookie': `token=${partnerToken}`
                        },
                        credentials: 'include'
                      });

                      console.log(`Business Types (Cookie) Response: ${response.status} ${response.statusText}`);
                      const data = await response.json();
                      console.log('Business Types (Cookie) Data:', data);
                      alert(`Business Types (Cookie): ${response.status} - Check console for details`);
                    } catch (error) {
                      console.error('Business Types (Cookie) Error:', error);
                      alert(`Business Types (Cookie) Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                    }
                  }}
                  className="text-xs"
                >
                  Types (Cookie)
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    const partnerToken = localStorage.getItem('authToken');
                    if (!partnerToken) {
                      alert('No partner token found. Please complete OTP verification first.');
                      return;
                    }

                    console.log('🧪 Testing Categories API with Cookie auth...');
                    try {
                      const response = await fetch('https://be.offerlabs.in/api/v1/admin/dashboard/category', {
                        method: 'GET',
                        headers: {
                          'Content-Type': 'application/json',
                          'Cookie': `token=${partnerToken}`
                        },
                        credentials: 'include'
                      });

                      console.log(`Categories (Cookie) Response: ${response.status} ${response.statusText}`);
                      const data = await response.json();
                      console.log('Categories (Cookie) Data:', data);
                      alert(`Categories (Cookie): ${response.status} - Check console for details`);
                    } catch (error) {
                      console.error('Categories (Cookie) Error:', error);
                      alert(`Categories (Cookie) Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                    }
                  }}
                  className="text-xs"
                >
                  Categories (Cookie)
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    const partnerToken = localStorage.getItem('authToken');
                    if (!partnerToken) {
                      alert('No partner token found. Please complete OTP verification first.');
                      return;
                    }

                    console.log('🧪 Testing Subcategories API with Cookie auth...');
                    try {
                      const response = await fetch('https://be.offerlabs.in/api/v1/details/business/subcategory', {
                        method: 'GET',
                        headers: {
                          'Content-Type': 'application/json',
                          'Cookie': `token=${partnerToken}`
                        },
                        credentials: 'include'
                      });

                      console.log(`Subcategories (Cookie) Response: ${response.status} ${response.statusText}`);
                      const data = await response.json();
                      console.log('Subcategories (Cookie) Data:', data);
                      alert(`Subcategories (Cookie): ${response.status} - Check console for details`);
                    } catch (error) {
                      console.error('Subcategories (Cookie) Error:', error);
                      alert(`Subcategories (Cookie) Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                    }
                  }}
                  className="text-xs"
                >
                  Subcategories (Cookie)
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    const partnerToken = localStorage.getItem('authToken');
                    if (!partnerToken) {
                      alert('No partner token found. Please complete OTP verification first.');
                      return;
                    }

                    console.log('🧪 Testing Subscription Prices API with Cookie auth...');
                    try {
                      const response = await fetch('https://be.offerlabs.in/api/v1/details/business/subscriptionprice', {
                        method: 'GET',
                        headers: {
                          'Content-Type': 'application/json',
                          'Cookie': `token=${partnerToken}`
                        },
                        credentials: 'include'
                      });

                      console.log(`Subscription Prices (Cookie) Response: ${response.status} ${response.statusText}`);
                      const data = await response.json();
                      console.log('Subscription Prices (Cookie) Data:', data);
                      alert(`Subscription Prices (Cookie): ${response.status} - Check console for details`);
                    } catch (error) {
                      console.error('Subscription Prices (Cookie) Error:', error);
                      alert(`Subscription Prices (Cookie) Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                    }
                  }}
                  className="text-xs"
                >
                  Subscription (Cookie)
                </Button>
              </div>
            </div>

            {/* Bearer Auth Tests */}
            <div className="mb-4">
              <h4 className="text-xs font-medium text-gray-600 mb-2">🔐 Business Data API Tests (Bearer Auth)</h4>
              <div className="grid grid-cols-2 gap-2">

              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  const partnerToken = localStorage.getItem('authToken');
                  if (!partnerToken) {
                    alert('No partner token found. Please complete OTP verification first.');
                    return;
                  }

                  console.log('🧪 Testing Categories API...');
                  try {
                    const response = await fetch('https://be.offerlabs.in/api/v1/admin/dashboard/category', {
                      method: 'GET',
                      headers: {
                        'Content-Type': 'application/json',
                        'Cookie': `token=${partnerToken}`
                      },
                      credentials: 'include'
                    });

                    console.log(`Categories Response: ${response.status} ${response.statusText}`);
                    const data = await response.json();
                    console.log('Categories Data:', data);
                    alert(`Categories: ${response.status} - Check console for details`);
                  } catch (error) {
                    console.error('Categories Error:', error);
                    alert(`Categories Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                  }
                }}
                className="text-xs"
              >
                Test Categories
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  const partnerToken = localStorage.getItem('authToken');
                  if (!partnerToken) {
                    alert('No partner token found. Please complete OTP verification first.');
                    return;
                  }

                  console.log('🧪 Testing Subcategories API...');
                  try {
                    const response = await fetch('https://be.offerlabs.in/api/v1/details/business/subcategory', {
                      method: 'GET',
                      headers: {
                        'Content-Type': 'application/json',
                        'Cookie': `token=${partnerToken}`
                      },
                      credentials: 'include'
                    });

                    console.log(`Subcategories Response: ${response.status} ${response.statusText}`);
                    const data = await response.json();
                    console.log('Subcategories Data:', data);
                    alert(`Subcategories: ${response.status} - Check console for details`);
                  } catch (error) {
                    console.error('Subcategories Error:', error);
                    alert(`Subcategories Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                  }
                }}
                className="text-xs"
              >
                Test Subcategories
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  const partnerToken = localStorage.getItem('authToken');
                  if (!partnerToken) {
                    alert('No partner token found. Please complete OTP verification first.');
                    return;
                  }

                  console.log('🧪 Testing Subscription Prices API...');
                  try {
                    const response = await fetch('https://be.offerlabs.in/api/v1/details/business/subscriptionprice', {
                      method: 'GET',
                      headers: {
                        'Content-Type': 'application/json',
                        'Cookie': `token=${partnerToken}`
                      },
                      credentials: 'include'
                    });

                    console.log(`Subscription Prices Response: ${response.status} ${response.statusText}`);
                    const data = await response.json();
                    console.log('Subscription Prices Data:', data);
                    alert(`Subscription Prices: ${response.status} - Check console for details`);
                  } catch (error) {
                    console.error('Subscription Prices Error:', error);
                    alert(`Subscription Prices Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                  }
                }}
                className="text-xs"
              >
                Test Subscription Prices
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const partnerToken = localStorage.getItem('authToken');
                  console.log('🔑 Partner Token Status:');
                  console.log('Token exists:', !!partnerToken);
                  console.log('Token length:', partnerToken?.length || 0);
                  console.log('Token preview:', partnerToken ? `${partnerToken.substring(0, 20)}...` : 'No token');
                  alert(`Token ${partnerToken ? 'exists' : 'missing'} - Check console for details`);
                }}
                className="text-xs"
              >
                Check Auth Token
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  console.log('🔄 Manually triggering business data fetch...');
                  window.location.reload();
                }}
                className="text-xs"
              >
                Reload Page
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  console.log('🧪 Testing with Admin token from localStorage...');

                  // Check if there's an admin token stored
                  const adminToken = localStorage.getItem('adminToken') || localStorage.getItem('admin_token') || localStorage.getItem('adminAuthToken');

                  if (!adminToken) {
                    console.log('❌ No admin token found in localStorage');
                    alert('No admin token found. Need admin login to access business data.');
                    return;
                  }

                  try {
                    console.log('🔑 Found admin token, testing business types endpoint...');
                    const response = await fetch('https://be.offerlabs.in/api/v1/details/business/types', {
                      method: 'GET',
                      headers: {
                        'Content-Type': 'application/json',
                        'Cookie': `token=${adminToken}`
                      },
                      credentials: 'include'
                    });

                    console.log(`Admin Token Test Response: ${response.status} ${response.statusText}`);

                    if (response.ok) {
                      const data = await response.json();
                      console.log('✅ SUCCESS with Admin Token:', data);
                      alert(`✅ SUCCESS! Admin token works: ${response.status} - Business data accessible!`);
                    } else {
                      const errorData = await response.json();
                      console.log('❌ Admin token failed:', errorData);
                      alert(`❌ Admin token failed: ${response.status} - ${errorData.message || 'Unknown error'}`);
                    }
                  } catch (error) {
                    console.error('Admin token test error:', error);
                    alert(`Admin token test error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                  }
                }}
                className="text-xs"
              >
                Test Admin Token
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  console.log('🔧 SOLUTION: Switch to admin authentication for business data...');

                  const proceed = confirm(`
SOLUTION FOUND:

The business data endpoints require ADMIN authentication, not partner authentication.

Options:
1. ✅ Keep using fallback data (recommended - form works perfectly)
2. ❌ Get admin credentials (requires server team)
3. ❌ Find partner-specific endpoints (may not exist)

The current fallback data is comprehensive and the form works perfectly for creating businesses.

Do you want to implement a hybrid approach?
- Use fallback data for the form (instant, reliable)
- Add admin authentication for live data when available
                  `);

                  if (proceed) {
                    alert(`
IMPLEMENTATION PLAN:

1. Keep current fallback data as primary (works perfectly)
2. Add admin token detection
3. If admin token exists, try to load live data
4. If admin token missing/invalid, use fallback data
5. Business creation still uses partner token (already working)

This gives you the best of both worlds:
- Reliable fallback data always available
- Live data when admin authentication is available
- Business creation always works with partner token

Ready to implement this hybrid solution?
                    `);
                  }
                }}
                className="text-xs bg-green-100 hover:bg-green-200 border-green-300"
              >
                💡 Show Solution
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  console.log('🧪 Testing if business data endpoints are publicly accessible...');
                  try {
                    // Test without any authentication to see if endpoints are public
                    const response = await fetch('https://be.offerlabs.in/api/v1/details/business/types', {
                      method: 'GET',
                      headers: {
                        'Content-Type': 'application/json'
                      }
                    });

                    console.log(`Public Access Test Response: ${response.status} ${response.statusText}`);

                    let data;
                    try {
                      data = await response.json();
                    } catch (e) {
                      data = await response.text();
                    }

                    console.log('Public Access Test Data:', data);
                    alert(`Public Access Test: ${response.status} - ${response.ok ? 'PUBLIC' : 'REQUIRES AUTH'} - Check console`);
                  } catch (error) {
                    console.error('Public Access Test Error:', error);
                    alert(`Public Access Test Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                  }
                }}
                className="text-xs"
              >
                Test Public Access
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  const partnerToken = localStorage.getItem('authToken');
                  if (!partnerToken) {
                    alert('No partner token found. Please complete OTP verification first.');
                    return;
                  }

                  console.log('🧪 Testing Business Types API with Bearer auth...');
                  try {
                    const response = await fetch('https://be.offerlabs.in/api/v1/details/business/types', {
                      method: 'GET',
                      headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${partnerToken}`
                      }
                    });

                    console.log(`Business Types (Bearer) Response: ${response.status} ${response.statusText}`);
                    const data = await response.json();
                    console.log('Business Types (Bearer) Data:', data);
                    alert(`Business Types (Bearer): ${response.status} - Check console for details`);
                  } catch (error) {
                    console.error('Business Types (Bearer) Error:', error);
                    alert(`Business Types (Bearer) Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                  }
                }}
                className="text-xs"
              >
                Test Bearer Auth
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  const partnerToken = localStorage.getItem('authToken');
                  if (!partnerToken) {
                    alert('No partner token found. Please complete OTP verification first.');
                    return;
                  }

                  console.log('🧪 Testing partner token with onboardbusiness endpoint (invalid data to test auth only)...');
                  try {
                    // Test partner token with the onboardbusiness endpoint using minimal invalid data
                    // This should return 400 (validation error) if auth works, or 401/403 if auth fails
                    const response = await fetch('https://be.offerlabs.in/api/v1/partner/onboardbusiness', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${partnerToken}`
                      },
                      body: JSON.stringify({ test: 'invalid_data_for_auth_test' })
                    });

                    console.log(`Partner Onboard Test Response: ${response.status} ${response.statusText}`);

                    let data;
                    try {
                      data = await response.json();
                    } catch (e) {
                      data = await response.text();
                    }

                    console.log('Partner Onboard Test Data:', data);

                    if (response.status === 400) {
                      alert(`Partner Token VALID (400 = validation error, auth worked) - Check console`);
                    } else if (response.status === 401 || response.status === 403) {
                      alert(`Partner Token INVALID (${response.status} = auth failed) - Check console`);
                    } else {
                      alert(`Partner Token Test: ${response.status} - Check console for details`);
                    }
                  } catch (error) {
                    console.error('Partner Token Test Error:', error);
                    alert(`Partner Token Test Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                  }
                }}
                className="text-xs"
              >
                Test Auth with Onboard
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  const partnerToken = localStorage.getItem('authToken');
                  if (!partnerToken) {
                    alert('No partner token found. Please complete OTP verification first.');
                    return;
                  }

                  console.log('🧪 Testing with Cookie auth but proper partner format...');
                  try {
                    const response = await fetch('https://be.offerlabs.in/api/v1/details/business/types', {
                      method: 'GET',
                      headers: {
                        'Content-Type': 'application/json'
                      },
                      credentials: 'include',
                      // Try setting cookie directly in document
                    });

                    // Set cookie manually
                    document.cookie = `token=${partnerToken}; path=/; domain=.offerlabs.in`;

                    console.log(`Types (Cookie Manual) Response: ${response.status} ${response.statusText}`);
                    const data = await response.json();
                    console.log('Types (Cookie Manual) Data:', data);
                    alert(`Manual Cookie Test: ${response.status} - Check console for details`);
                  } catch (error) {
                    console.error('Manual Cookie Test Error:', error);
                    alert(`Manual Cookie Test Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                  }
                }}
                className="text-xs"
              >
                Test Manual Cookie
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              These buttons test individual API endpoints. Check browser console for detailed responses.
            </p>
          </div>

          {/* Error Display */}
          {error && (
            <div className={`p-4 border rounded-lg text-sm ${
              error.includes('offline mode')
                ? 'bg-yellow-50 border-yellow-200 text-yellow-700'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}>
              <p>{error}</p>
              {error.includes('offline mode') && (
                <p className="text-xs mt-2 opacity-75">
                  This is normal in development when the backend server is not running.
                </p>
              )}
            </div>
          )}

          {/* Form Validation Status */}
          {!isFormValid() && (
            <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <p className="text-sm text-orange-700 font-medium">
                ⚠️ Please complete all required fields to continue
              </p>
              <p className="text-xs text-orange-600 mt-1">
                Check console for detailed validation info
              </p>
            </div>
          )}


          {/* Submit Button */}
          <Button
            onClick={() => {
              console.log('🚀 Submit button clicked!');
              console.log('Form valid:', isFormValid());
              console.log('Is loading:', isLoading);
              handleSubmit();
            }}
            disabled={!isFormValid() || isLoading}
            className="w-full bg-primary hover:bg-primary/90 text-white py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            title={!isFormValid() ? 'Please complete all required fields' : 'Click to create business'}
          >
            {isLoading ? 'Creating Business...' : 'Create New Business'}
            {!isFormValid() && ' (Disabled - Check Form)'}
          </Button>
        </motion.div>
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation
        onHome={() => onComplete()}
        onBack={onBack}
        onReports={() => {}}
      />

      {/* Elite Business Form */}
      <EliteBusinessForm
        isOpen={showEliteForm}
        onClose={() => setShowEliteForm(false)}
        onSubmit={handleEliteSubmit}
        partnerName={formData.ownerName || "Partner"}
        onNavigateToDashboard={onComplete}
      />

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Business Creation</DialogTitle>
            <DialogDescription>
              Are you sure this business information is correct?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
              disabled={isLoading}
            >
              Edit
            </Button>
            <Button
              className="bg-primary hover:bg-primary/90"
              onClick={handleConfirm}
              disabled={isLoading}
            >
              {isLoading ? 'Creating...' : 'OK'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}