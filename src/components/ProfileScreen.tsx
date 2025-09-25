import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { ArrowLeft, Camera, Edit3, User, Phone, Mail, MapPin, Calendar, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { apiService } from '../services/api';

interface ProfileScreenProps {
  onBack: () => void;
}

interface PartnerData {
  id?: string;
  name?: string;
  phone?: string;
  email?: string;
  adharNo?: string;
  panNo?: string;
  bankName?: string;
  bankAccNo?: string;
  accHolderName?: string;
  ifsc?: string;
  branch?: string;
  partnerStatus?: string;
  createdAt?: string;
  updatedAt?: string;
}

export function ProfileScreen({ onBack }: ProfileScreenProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [partnerData, setPartnerData] = useState<PartnerData | null>(null);
  const [editData, setEditData] = useState({
    name: '',
    phone: '',
    email: '',
    bankName: '',
    bankAccNo: '',
    accHolderName: '',
    ifsc: '',
    branch: ''
  });

  useEffect(() => {
    const fetchPartnerData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const dashboardData = await apiService.getDashboard();
        console.log('Partner Dashboard Data:', dashboardData);

        if (dashboardData && dashboardData.partner) {
          const partner = dashboardData.partner;
          setPartnerData(partner);

          // Set edit data with partner information
          setEditData({
            name: partner.name || '',
            phone: partner.phone || '',
            email: partner.email || '',
            bankName: partner.bankName || '',
            bankAccNo: partner.bankAccNo || '',
            accHolderName: partner.accHolderName || '',
            ifsc: partner.ifsc || '',
            branch: partner.branch || ''
          });
        }
      } catch (err) {
        console.error('Failed to fetch partner data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load profile data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPartnerData();
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    setIsEditing(false);
    // Handle save logic here
    console.log('Profile updated:', editData);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm p-4 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <h1 className="text-lg font-semibold">Profile</h1>
          <div></div>
        </div>
        <div className="p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <div className="text-red-600 mb-2">
              <User className="w-12 h-12 mx-auto mb-4" />
            </div>
            <h3 className="text-lg font-semibold text-red-800 mb-2">Failed to Load Profile</h3>
            <p className="text-red-700 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()} className="bg-red-600 hover:bg-red-700">
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <h1 className="text-lg font-semibold">Profile</h1>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsEditing(!isEditing)}
        >
          <Edit3 className="w-5 h-5" />
        </Button>
      </div>

      <div className="p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-lg p-6 shadow-sm"
        >
          {/* Profile Photo Section */}
          <div className="text-center mb-8">
            <div className="relative inline-block">
              <Avatar className="w-24 h-24 mx-auto">
                <AvatarImage src="/placeholder-avatar.jpg" alt="Profile" />
                <AvatarFallback className="text-2xl bg-gradient-to-r from-pink-100 to-blue-100">
                  {(partnerData?.name || 'P').charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              {isEditing && (
                <Button
                  size="sm"
                  className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0 bg-gradient-to-r from-pink-600 to-blue-600 hover:from-pink-700 hover:to-blue-700"
                >
                  <Camera className="w-4 h-4" />
                </Button>
              )}
            </div>
            
            {isEditing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-3"
              >
                <Button
                  variant="outline"
                  size="sm"
                  className="text-sm"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Edit Profile Photo
                </Button>
              </motion.div>
            )}
          </div>

          {/* Profile Information */}
          <div className="space-y-6">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={isEditing ? editData.name : (partnerData?.name || 'Not provided')}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="mt-2"
                readOnly={!isEditing}
              />
            </div>

            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={isEditing ? editData.phone : (partnerData?.phone || 'Not provided')}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="mt-2"
                readOnly={!isEditing}
              />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={isEditing ? editData.email : (partnerData?.email || 'Not provided')}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="mt-2"
                readOnly={!isEditing}
              />
            </div>

            {/* Partner Status */}
            <div>
              <Label>Partner Status</Label>
              <div className="mt-2 p-3 bg-gray-50 rounded-lg border">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${
                    partnerData?.partnerStatus === 'approved' ? 'bg-green-500' :
                    partnerData?.partnerStatus === 'rejected' ? 'bg-red-500' :
                    'bg-yellow-500'
                  }`}></div>
                  <span className="font-medium capitalize">
                    {partnerData?.partnerStatus || 'Pending'}
                  </span>
                </div>
                {partnerData?.createdAt && (
                  <p className="text-sm text-gray-500 mt-1">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    Joined: {new Date(partnerData.createdAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>

            {/* Bank Details Section */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <User className="w-5 h-5" />
                Bank Details
              </h3>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Input
                    id="bankName"
                    value={isEditing ? editData.bankName : (partnerData?.bankName || 'Not provided')}
                    onChange={(e) => handleInputChange('bankName', e.target.value)}
                    className="mt-2"
                    readOnly={!isEditing}
                  />
                </div>

                <div>
                  <Label htmlFor="bankAccNo">Account Number</Label>
                  <Input
                    id="bankAccNo"
                    value={isEditing ? editData.bankAccNo : (partnerData?.bankAccNo || 'Not provided')}
                    onChange={(e) => handleInputChange('bankAccNo', e.target.value)}
                    className="mt-2"
                    readOnly={!isEditing}
                  />
                </div>

                <div>
                  <Label htmlFor="accHolderName">Account Holder Name</Label>
                  <Input
                    id="accHolderName"
                    value={isEditing ? editData.accHolderName : (partnerData?.accHolderName || 'Not provided')}
                    onChange={(e) => handleInputChange('accHolderName', e.target.value)}
                    className="mt-2"
                    readOnly={!isEditing}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="ifsc">IFSC Code</Label>
                    <Input
                      id="ifsc"
                      value={isEditing ? editData.ifsc : (partnerData?.ifsc || 'Not provided')}
                      onChange={(e) => handleInputChange('ifsc', e.target.value)}
                      className="mt-2"
                      readOnly={!isEditing}
                    />
                  </div>
                  <div>
                    <Label htmlFor="branch">Branch</Label>
                    <Input
                      id="branch"
                      value={isEditing ? editData.branch : (partnerData?.branch || 'Not provided')}
                      onChange={(e) => handleInputChange('branch', e.target.value)}
                      className="mt-2"
                      readOnly={!isEditing}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* KYC Details Section */}
            {(partnerData?.adharNo || partnerData?.panNo) && (
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Check className="w-5 h-5" />
                  KYC Details
                </h3>

                <div className="space-y-4">
                  {partnerData.adharNo && (
                    <div>
                      <Label>Aadhaar Number</Label>
                      <Input
                        value={partnerData.adharNo}
                        className="mt-2"
                        readOnly
                      />
                    </div>
                  )}
                  {partnerData.panNo && (
                    <div>
                      <Label>PAN Number</Label>
                      <Input
                        value={partnerData.panNo}
                        className="mt-2"
                        readOnly
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {isEditing && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3 pt-4"
              >
                <Button
                  variant="outline"
                  onClick={() => setIsEditing(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  className="flex-1 bg-gradient-to-r from-pink-600 to-blue-600 hover:from-pink-700 hover:to-blue-700 text-white"
                >
                  Save Changes
                </Button>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}