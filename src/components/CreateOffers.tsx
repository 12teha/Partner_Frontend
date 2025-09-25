import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { ArrowLeft, Upload, Calendar, Send, Camera, Image, X, Plus } from 'lucide-react';
import { apiService } from '../services/api';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Checkbox } from './ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { BackButton } from './atoms/BackButton';
import { BottomNavigation } from './atoms/BottomNavigation';

interface CreateOffersProps {
  onBack: () => void;
}

export function CreateOffers({ onBack }: CreateOffersProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    toc: '',
    originalPrice: '',
    discountedPrice: '',
    discountPercentage: '',
    photos: [] as string[],
    startDateTime: '',
    endDateTime: '',
    offerType: 'published',
    businessId: ''
  });

  const [businesses, setBusinesses] = useState<any[]>([]);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [error, setError] = useState('');
  
  // Load businesses on component mount
  useEffect(() => {
    loadBusinesses();
  }, []);

  const loadBusinesses = async () => {
    try {
      setIsLoading(true);
      console.log('🔄 Loading businesses for offer creation...');

      const response = await apiService.getOnboardedBusinesses();

      // Handle the response structure (response.business)
      let businessList = [];
      if (response.business && Array.isArray(response.business)) {
        businessList = response.business;
      } else if (response.businesses && Array.isArray(response.businesses)) {
        businessList = response.businesses;
      } else if (response.data && Array.isArray(response.data)) {
        businessList = response.data;
      }

      // Filter only approved businesses for offer creation (use same logic as ManageBusiness)
      const approvedBusinesses = businessList.filter(business => {
        // Get raw status from API - check multiple possible field names
        const rawStatus =
          business.status ||
          business.approval_status ||
          business.approvalStatus ||
          business.business_status ||
          business.businessStatus ||
          business.verification_status ||
          business.verificationStatus ||
          business.application_status ||
          business.applicationStatus ||
          '';

        // Normalize status to match our expected values
        const statusLower = rawStatus.toString().toLowerCase().trim();

        console.log(`🔍 Business ${business.business_name || business.id}: Status = "${rawStatus}" -> normalized = "${statusLower}"`);

        // Check if business is approved (same logic as ManageBusiness)
        const isApproved = ['approved', 'active', 'accept', 'accepted', 'live'].includes(statusLower);
        console.log(`✅ Business ${business.business_name || business.id}: Is approved = ${isApproved}`);

        return isApproved;
      });

      setBusinesses(approvedBusinesses);
      console.log('📊 Business filtering results:');
      console.log(`  - Total businesses loaded: ${businessList.length}`);
      console.log(`  - Approved businesses: ${approvedBusinesses.length}`);
      console.log('✅ Final approved businesses for offers:', approvedBusinesses);

      // If no approved businesses found, log all business statuses for debugging
      if (approvedBusinesses.length === 0 && businessList.length > 0) {
        console.warn('⚠️ No approved businesses found. Here are all business statuses:');
        businessList.forEach((business, index) => {
          console.log(`  Business ${index + 1}: ${business.business_name || business.id} - Status: "${business.status}"`);
        });
      }

    } catch (error) {
      console.error('❌ Failed to load businesses:', error);
      setError('Failed to load businesses. Using fallback data.');

      // Fallback to mock data
      setBusinesses([
        { id: '1', business_name: 'Tech Solutions Pvt Ltd', status: 'approved' },
        { id: '2', business_name: 'Fashion Hub', status: 'approved' },
        { id: '3', business_name: 'Food Corner', status: 'approved' }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    // Auto-calculate discount percentage when original and discounted prices are entered
    if (field === 'originalPrice' || field === 'discountedPrice') {
      const original = field === 'originalPrice' ? parseFloat(value as string) : parseFloat(formData.originalPrice);
      const discounted = field === 'discountedPrice' ? parseFloat(value as string) : parseFloat(formData.discountedPrice);

      if (original && discounted && original > discounted) {
        const discountPercentage = ((original - discounted) / original * 100).toFixed(2);
        setFormData(prev => ({ ...prev, discountPercentage }));
      }
    }
  };

  // Handle image selection
  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    // Validate file types and size
    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        setError(`${file.name} is not a valid image file`);
        return false;
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError(`${file.name} is too large (max 5MB)`);
        return false;
      }
      return true;
    });

    // Check total image limit (max 5 images)
    const totalImages = selectedImages.length + validFiles.length;
    if (totalImages > 5) {
      setError('Maximum 5 images allowed');
      return;
    }

    setSelectedImages(prev => [...prev, ...validFiles]);
    setError(''); // Clear any previous errors
  };

  // Remove selected image
  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  // Upload images to S3 using the same method as CreateBusiness
  const uploadImages = async (): Promise<string[]> => {
    if (selectedImages.length === 0) {
      throw new Error('Please select at least one image');
    }

    setIsUploading(true);

    try {
      setUploadProgress(`📤 Uploading ${selectedImages.length} image${selectedImages.length > 1 ? 's' : ''}...`);
      console.log('🔄 Starting image upload for offer images...');

      // Use the same uploadFiles method as CreateBusiness with 'offer' type
      const uploadedUrls = await apiService.uploadFiles(selectedImages, 'offer');

      console.log('✅ All offer images uploaded successfully:', uploadedUrls);
      setUploadProgress('✅ All images uploaded successfully!');

      return uploadedUrls;
    } catch (error) {
      console.error('❌ Offer image upload failed:', error);
      throw new Error(`Image upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsUploading(false);
      setUploadProgress('');
    }
  };

  const handlePublishOffer = () => {
    // Basic validation
    if (!formData.businessId || !formData.title || !formData.originalPrice || !formData.discountedPrice) {
      setError('Please fill in all required fields');
      return;
    }

    if (selectedImages.length === 0) {
      setError('Please select at least one image');
      return;
    }

    if (!formData.startDateTime || !formData.endDateTime) {
      setError('Please set offer start and end dates');
      return;
    }

    setShowConfirmDialog(true);
  };

  const handleConfirmPublish = async () => {
    try {
      setIsLoading(true);
      setError('');
      setUploadProgress('Creating offer...');

      // First upload images
      const imageUrls = await uploadImages();

      // Convert datetime-local format to ISO string format for API
      const startDateISO = new Date(formData.startDateTime).toISOString();
      const endDateISO = new Date(formData.endDateTime).toISOString();

      console.log('🔄 Date conversion:');
      console.log('  - Start datetime input:', formData.startDateTime);
      console.log('  - Start datetime ISO:', startDateISO);
      console.log('  - End datetime input:', formData.endDateTime);
      console.log('  - End datetime ISO:', endDateISO);

      // Prepare offer data according to API specification (field names must match API exactly)
      const offerData = {
        businessId: formData.businessId,
        title: formData.title,
        description: formData.description,
        toc: formData.toc,
        originalPrice: parseFloat(formData.originalPrice),
        discountedPrice: parseFloat(formData.discountedPrice),
        discountPercentage: parseFloat(formData.discountPercentage || '0'),
        photos: imageUrls,
        startdatetime: startDateISO, // API expects lowercase 'startdatetime' in ISO format
        enddatetime: endDateISO,     // API expects lowercase 'enddatetime' in ISO format
        offerType: formData.offerType
      };

      console.log('🔄 Final offer data being sent to API:', offerData);

      // Create offer
      setUploadProgress('Submitting offer...');
      const result = await apiService.createOffer(offerData);

      setUploadProgress('Offer created successfully!');
      console.log('✅ Offer created:', result);

      // Show success and redirect after delay
      setTimeout(() => {
        setShowConfirmDialog(false);
        onBack();
      }, 2000);

    } catch (error) {
      console.error('❌ Failed to create offer:', error);
      setError(error instanceof Error ? error.message : 'Failed to create offer');
      setUploadProgress('');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <BackButton onClick={onBack} />
      
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-center">
        <h1 className="text-lg font-semibold">Create Offers</h1>
      </div>

      <div className="p-4 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-lg p-6 shadow-sm space-y-6"
        >
          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* Upload Progress */}
          {uploadProgress && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2">
                {isUploading && (
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                )}
                <p className="text-sm text-blue-800">{uploadProgress}</p>
              </div>
            </div>
          )}

          {/* Business Selection */}
          <div>
            <Label htmlFor="businessId">
              Business Selection <span className="text-red-500">*</span>
            </Label>
            <Select value={formData.businessId} onValueChange={(value) => handleInputChange('businessId', value)}>
              <SelectTrigger className="mt-2">
                <SelectValue placeholder={isLoading ? "Loading businesses..." : "Select business"} />
              </SelectTrigger>
              <SelectContent>
                {businesses.map((business) => (
                  <SelectItem key={business.id} value={business.id}>
                    {business.business_name || business.businessName || business.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {businesses.length === 0 && !isLoading && (
              <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800 font-medium">
                  No approved businesses found
                </p>
                <p className="text-xs text-yellow-700 mt-1">
                  You need approved businesses to create offers. Check the console for debugging information about business statuses.
                </p>
                <button
                  onClick={loadBusinesses}
                  className="mt-2 px-3 py-1 bg-yellow-200 text-yellow-800 rounded text-xs hover:bg-yellow-300"
                >
                  Reload Businesses
                </button>
              </div>
            )}
          </div>

          {/* Offer Title */}
          <div>
            <Label htmlFor="title">
              Offer Title <span className="text-red-500">*</span>
            </Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Enter offer title"
              className="mt-2"
            />
          </div>

          {/* Offer Description */}
          <div>
            <Label htmlFor="description">Offer Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Enter offer description (optional)"
              className="mt-2"
              rows={3}
            />
          </div>

          {/* Terms & Conditions */}
          <div>
            <Label htmlFor="toc">Terms and Conditions</Label>
            <Textarea
              id="toc"
              value={formData.toc}
              onChange={(e) => handleInputChange('toc', e.target.value)}
              placeholder="Enter terms and conditions (optional)"
              className="mt-2"
              rows={3}
            />
          </div>

          {/* Pricing */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="originalPrice">
                  Original Price <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="originalPrice"
                  type="number"
                  value={formData.originalPrice}
                  onChange={(e) => handleInputChange('originalPrice', e.target.value)}
                  placeholder="Enter original price"
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="discountedPrice">
                  Discounted Price <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="discountedPrice"
                  type="number"
                  value={formData.discountedPrice}
                  onChange={(e) => handleInputChange('discountedPrice', e.target.value)}
                  placeholder="Enter discounted price"
                  className="mt-2"
                />
              </div>
            </div>

            {/* Calculated Discount Percentage */}
            {formData.discountPercentage && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-green-800">
                    Calculated Discount:
                  </span>
                  <span className="text-lg font-bold text-green-600">
                    {formData.discountPercentage}%
                  </span>
                </div>
                <p className="text-xs text-green-600 mt-1">
                  You save ₹{formData.originalPrice && formData.discountedPrice ?
                    (parseFloat(formData.originalPrice) - parseFloat(formData.discountedPrice)).toFixed(2) : '0'}
                </p>
              </div>
            )}
          </div>

          {/* Offer Duration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startDateTime">
                Offer Start Date & Time <span className="text-red-500">*</span>
              </Label>
              <Input
                id="startDateTime"
                type="datetime-local"
                value={formData.startDateTime}
                onChange={(e) => handleInputChange('startDateTime', e.target.value)}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="endDateTime">
                Offer End Date & Time <span className="text-red-500">*</span>
              </Label>
              <Input
                id="endDateTime"
                type="datetime-local"
                value={formData.endDateTime}
                onChange={(e) => handleInputChange('endDateTime', e.target.value)}
                className="mt-2"
              />
            </div>
          </div>

          {/* Image Upload Section */}
          <div className="space-y-4">
            <div>
              <Label>
                Offer Images <span className="text-red-500">*</span>
              </Label>
              <p className="text-xs text-gray-500 mt-1">Minimum 1 image, Maximum 5 images (Max 5MB each)</p>

              {/* File Input */}
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageSelect}
                className="hidden"
                id="offer-images"
                disabled={isUploading}
              />

              <Button
                variant="outline"
                className="w-full mt-2 h-12"
                onClick={() => document.getElementById('offer-images')?.click()}
                disabled={isUploading || selectedImages.length >= 5}
              >
                <Plus className="w-5 h-5 mr-2" />
                {selectedImages.length === 0
                  ? 'Select Offer Images'
                  : `Add More Images (${selectedImages.length}/5)`}
              </Button>

              {/* Selected Images Preview */}
              {selectedImages.length > 0 && (
                <div className="mt-4 space-y-3">
                  <h4 className="text-sm font-medium">Selected Images:</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {selectedImages.map((file, index) => (
                      <div key={index} className="relative aspect-[4/3] bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                          disabled={isUploading}
                        >
                          <X className="w-3 h-3" />
                        </button>
                        <div className="absolute bottom-1 left-1 right-1 bg-black/60 text-white text-xs p-1 rounded">
                          {file.name.length > 20 ? `${file.name.substring(0, 17)}...` : file.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-4">
            <Button
              onClick={handlePublishOffer}
              className="w-full bg-primary hover:bg-primary/90 text-white"
              disabled={isLoading || isUploading}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Creating Offer...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Create Offer
                </>
              )}
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation
        onHome={() => onBack()}
        onBack={onBack}
        onReports={() => {}}
      />

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={!isLoading ? setShowConfirmDialog : undefined}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Offer</DialogTitle>
            <DialogDescription>
              {isLoading
                ? 'Creating your offer...'
                : 'Are you sure you want to create this offer? Images will be uploaded to S3 and the offer will be submitted.'}
            </DialogDescription>
          </DialogHeader>

          {/* Show offer summary */}
          {!isLoading && (
            <div className="py-4 space-y-2 border-t border-b text-sm">
              <div><strong>Business:</strong> {businesses.find(b => b.id === formData.businessId)?.business_name || 'Selected Business'}</div>
              <div><strong>Title:</strong> {formData.title}</div>
              <div><strong>Price:</strong> ₹{formData.discountedPrice} (was ₹{formData.originalPrice})</div>
              <div><strong>Discount:</strong> {formData.discountPercentage}%</div>
              <div><strong>Images:</strong> {selectedImages.length} selected</div>
            </div>
          )}

          {/* Progress display */}
          {uploadProgress && (
            <div className="py-3 px-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2">
                {isUploading && (
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                )}
                <p className="text-sm text-blue-800">{uploadProgress}</p>
              </div>
            </div>
          )}

          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              className="bg-primary hover:bg-primary/90"
              onClick={handleConfirmPublish}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Creating...
                </>
              ) : (
                'Create Offer'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}