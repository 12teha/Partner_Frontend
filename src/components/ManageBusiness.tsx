import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { ArrowLeft, Search, Clock, CheckCircle, XCircle, Eye, AlertCircle, List } from 'lucide-react';
import { apiService } from '../services/api';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { BackButton } from './atoms/BackButton';
import { BottomNavigation } from './atoms/BottomNavigation';

interface ManageBusinessProps {
  onBack: () => void;
}

export function ManageBusiness({ onBack }: ManageBusinessProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [selectedBusiness, setSelectedBusiness] = useState<any>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Load businesses on component mount
  useEffect(() => {
    loadBusinesses();
  }, []);

  const loadBusinesses = async () => {
    try {
      setIsLoading(true);
      setError('');
      console.log('🔄 Loading onboarded businesses...');

      const response = await apiService.getOnboardedBusinesses();
      console.log('✅ Businesses loaded:', response);

      // Handle different possible response structures
      let businessList = [];
      console.log('🔍 Analyzing response structure for businesses...');

      if (response.business && Array.isArray(response.business)) {
        businessList = response.business;
        console.log('📋 Found businesses in response.business:', businessList.length);
      } else if (response.businesses && Array.isArray(response.businesses)) {
        businessList = response.businesses;
        console.log('📋 Found businesses in response.businesses:', businessList.length);
      } else if (response.data && Array.isArray(response.data)) {
        businessList = response.data;
        console.log('📋 Found businesses in response.data:', businessList.length);
      } else if (Array.isArray(response)) {
        businessList = response;
        console.log('📋 Found businesses as direct array:', businessList.length);
      } else if (response.result && Array.isArray(response.result)) {
        businessList = response.result;
        console.log('📋 Found businesses in response.result:', businessList.length);
      } else if (response.onboardedBusinesses && Array.isArray(response.onboardedBusinesses)) {
        businessList = response.onboardedBusinesses;
        console.log('📋 Found businesses in response.onboardedBusinesses:', businessList.length);
      } else {
        console.warn('⚠️ Unexpected response structure:', response);
        console.warn('⚠️ Available keys:', Object.keys(response || {}));

        // Try to find any array in the response
        for (const [key, value] of Object.entries(response || {})) {
          if (Array.isArray(value)) {
            console.log(`🔍 Found array in response.${key} with length:`, value.length);
            if (value.length > 0) {
              console.log(`🔍 Sample item from ${key}:`, value[0]);
            }
          }
        }

        businessList = [];
      }

      console.log('📊 Final business list length:', businessList.length);
      if (businessList.length > 0) {
        console.log('📋 Sample business data:', businessList[0]);
      }

      // Normalize business data to ensure consistent fields (based on actual API response)
      const normalizedBusinesses = businessList.map((business: any, index: number) => {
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
          'pending';

        console.log(`📊 Business ${business.business_name || business.id}:`);
        console.log(`  - Raw data status fields:`, {
          status: business.status,
          approval_status: business.approval_status,
          approvalStatus: business.approvalStatus,
          business_status: business.business_status,
          businessStatus: business.businessStatus,
          verification_status: business.verification_status,
          verificationStatus: business.verificationStatus,
          application_status: business.application_status,
          applicationStatus: business.applicationStatus
        });
        console.log(`  - Final raw status: "${rawStatus}"`);

        // Normalize status to match our expected values
        let normalizedStatus = 'pending'; // default
        const statusLower = rawStatus.toString().toLowerCase().trim();

        if (['approved', 'active', 'accept', 'accepted', 'live'].includes(statusLower)) {
          normalizedStatus = 'approved';
        } else if (['rejected', 'declined', 'reject', 'inactive', 'denied'].includes(statusLower)) {
          normalizedStatus = 'rejected';
        } else if (['pending', 'review', 'under_review', 'waiting', 'submitted'].includes(statusLower)) {
          normalizedStatus = 'pending';
        } else {
          // Unknown status - log for debugging
          console.warn(`⚠️ Unknown status "${rawStatus}" for business ${business.business_name || business.id}. Defaulting to pending.`);
        }

        console.log(`📊 Business ${business.business_name || business.id}: Final status = "${normalizedStatus}"`);

        return {
        id: business.id || business._id || `business-${index}`,
        name: business.business_name || business.businessName || business.name || 'Unknown Business',
        type: business.business_type || business.businessType || business.type || 'Unknown',
        owner: business.owner_name || business.ownerName || business.owner || 'Unknown Owner',
        status: normalizedStatus,
        phone: business.phone || business.contact_phone || business.contactPhone || 'N/A',
        email: business.email || business.contact_email || business.contactEmail || 'N/A',
        address: business.address || business.business_address || 'N/A',
        category: business.category || business.business_category || business.businessCategory || 'N/A',
        submittedDate: business.created_at || business.createdAt || business.submitted_date || business.submittedDate || business.dateCreated || new Date().toISOString().split('T')[0],
        approvedDate: business.approved_at || business.approvedAt || business.approved_date || business.approvedDate || null,
        rejectedDate: business.rejected_at || business.rejectedAt || business.rejected_date || business.rejectedDate || null,
        rejectionReason: business.rejection_reason || business.rejectionReason || business.reason || null,
        gst: business.gst || business.gst_number || business.gstNumber || null,
        panNo: business.pan_no || business.panNo || business.pan_number || business.panNumber || null,
        businessDescription: business.business_description || business.businessDescription || business.description || null,
        subscriptionPrice: business.subscription_price || business.subscriptionPrice || 0
        };
      });

      setBusinesses(normalizedBusinesses);
      console.log('✅ Normalized businesses:', normalizedBusinesses);

    } catch (error) {
      console.error('❌ Failed to load businesses:', error);
      setError('Failed to load businesses. Please try again.');

      // Use fallback mock data if API fails
      console.log('⚠️ Using fallback mock data due to API failure');
      setBusinesses(getFallbackBusinesses());
    } finally {
      setIsLoading(false);
    }
  };

  // Fallback mock data for when API fails
  const getFallbackBusinesses = () => [
    {
      id: 1,
      name: 'Tech Solutions Pvt Ltd',
      type: 'Small',
      owner: 'John Doe',
      status: 'pending',
      phone: '+91 98765 43210',
      email: 'john@techsolutions.com',
      address: 'MG Road, Bengaluru, Karnataka 560001',
      category: 'Technology',
      submittedDate: '2024-01-15'
    },
    {
      id: 2,
      name: 'Food Corner',
      type: 'Nano',
      owner: 'Mike Johnson',
      status: 'approved',
      phone: '+91 76543 21098',
      email: 'mike@foodcorner.com',
      address: 'Koramangala, Bengaluru, Karnataka 560034',
      category: 'Food & Beverages',
      approvedDate: '2024-01-10'
    },
    {
      id: 3,
      name: 'Jewelry Mart',
      type: 'Elite',
      owner: 'David Brown',
      status: 'rejected',
      phone: '+91 54321 09876',
      email: 'david@jewelrymart.com',
      address: 'Chickpet, Bengaluru, Karnataka 560053',
      category: 'Jewelry',
      rejectedDate: '2024-01-20',
      rejectionReason: 'Incomplete documentation'
    }
  ];

  // Group businesses by status
  const groupBusinessesByStatus = () => {
    return {
      all: businesses, // All businesses regardless of status
      pending: businesses.filter(b => b.status === 'pending'),
      approved: businesses.filter(b => b.status === 'approved' || b.status === 'active'),
      rejected: businesses.filter(b => b.status === 'rejected' || b.status === 'declined')
    };
  };

  const businessesByStatus = groupBusinessesByStatus();

  const handleViewDetails = (business: any) => {
    setSelectedBusiness(business);
    setShowDetails(true);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-orange-500" />;
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-orange-100 text-orange-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredBusinesses = businessesByStatus[activeTab as keyof typeof businessesByStatus].filter(business =>
    business.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    business.owner.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <BackButton onClick={onBack} />
      
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-center">
        <h1 className="text-lg font-semibold">Manage Business</h1>
      </div>

      <div className="p-4">
        {/* Loading State */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center py-12"
          >
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              <span className="text-lg font-medium text-gray-700">Loading businesses...</span>
            </div>
            <p className="text-gray-500 text-sm">Fetching your onboarded businesses from server</p>
          </motion.div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg"
          >
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <h3 className="font-medium text-red-800">Failed to load businesses</h3>
            </div>
            <p className="text-red-700 text-sm mb-3">{error}</p>
            <Button
              onClick={loadBusinesses}
              size="sm"
              variant="outline"
              className="text-red-700 border-red-300 hover:bg-red-100"
            >
              Try Again
            </Button>
          </motion.div>
        )}

        {!isLoading && (
          <>
            {/* Debug Status Info - Temporary */}
            {businesses.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg"
              >
                <div className="text-sm">
                  <h4 className="font-medium text-gray-800 mb-2">📊 Status Distribution:</h4>
                  <div className="flex gap-4 text-xs">
                    <span>All: {businessesByStatus.all.length}</span>
                    <span>Pending: {businessesByStatus.pending.length}</span>
                    <span>Approved: {businessesByStatus.approved.length}</span>
                    <span>Rejected: {businessesByStatus.rejected.length}</span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    Check console for detailed status mapping logs
                  </p>
                </div>
              </motion.div>
            )}

            {/* Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-6"
            >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Quick search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white"
            />
          </div>
        </motion.div>

        {/* Status Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex gap-2 mb-6 overflow-x-auto pb-2"
        >
          {[
            { key: 'all', label: 'All Business', icon: List },
            { key: 'pending', label: 'Pending Business', icon: Clock },
            { key: 'approved', label: 'Approved Business', icon: CheckCircle },
            { key: 'rejected', label: 'Rejected Business', icon: XCircle }
          ].map((tab) => {
            const count = businessesByStatus[tab.key as keyof typeof businessesByStatus].length;
            return (
            <Button
              key={tab.key}
              variant={activeTab === tab.key ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveTab(tab.key)}
              className={`whitespace-nowrap flex items-center gap-2 ${
                activeTab === tab.key
                  ? 'bg-primary text-white'
                  : ''
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label} ({count})
            </Button>
            );
          })}
        </motion.div>

        {/* Business List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="space-y-4"
        >
          {filteredBusinesses.length > 0 ? (
            filteredBusinesses.map((business, index) => (
              <motion.div
                key={business.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 mb-1">{business.name}</h3>
                        <p className="text-sm text-gray-600">Owner: {business.owner}</p>
                        <p className="text-sm text-gray-600">Type: {business.type}</p>
                        {/* Show additional info when viewing all businesses */}
                        {activeTab === 'all' && (
                          <p className="text-xs text-gray-500 mt-1">
                            Phone: {business.phone} • Email: {business.email}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(business.status)}
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(business.status)}`}>
                          {business.status.charAt(0).toUpperCase() + business.status.slice(1)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleViewDetails(business)}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </Button>
                      {business.status === 'pending' && (
                        <Button variant="outline" size="sm" className="flex-1">
                          Edit
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="font-medium text-gray-800 mb-2">No businesses found</h3>
              <p className="text-gray-600 text-sm">
                {searchQuery
                  ? 'Try adjusting your search criteria'
                  : activeTab === 'all'
                    ? 'No businesses have been created yet'
                    : `No businesses in ${activeTab} status yet`}
              </p>
            </div>
          )}
        </motion.div>
          </>
        )}
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation
        onHome={() => onBack()}
        onBack={onBack}
        onReports={() => {}}
      />

      {/* Business Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-md max-h-96">
          <DialogHeader>
            <DialogTitle>Business Details</DialogTitle>
            <DialogDescription>
              View detailed information about the selected business application.
            </DialogDescription>
          </DialogHeader>
          {selectedBusiness && (
            <div className="space-y-4 max-h-64 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Business Name</p>
                  <p className="text-sm">{selectedBusiness.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Type</p>
                  <p className="text-sm">{selectedBusiness.type}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Owner</p>
                  <p className="text-sm">{selectedBusiness.owner}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Category</p>
                  <p className="text-sm">{selectedBusiness.category}</p>
                </div>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-600">Phone</p>
                <p className="text-sm">{selectedBusiness.phone}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-600">Email</p>
                <p className="text-sm">{selectedBusiness.email}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-600">Address</p>
                <p className="text-sm">{selectedBusiness.address}</p>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedBusiness.status)}`}>
                  {selectedBusiness.status.charAt(0).toUpperCase() + selectedBusiness.status.slice(1)}
                </span>
                {getStatusIcon(selectedBusiness.status)}
              </div>

              {selectedBusiness.status === 'pending' && (
                <div>
                  <p className="text-sm font-medium text-gray-600">Submitted Date</p>
                  <p className="text-sm">{selectedBusiness.submittedDate}</p>
                </div>
              )}

              {selectedBusiness.status === 'approved' && (
                <div>
                  <p className="text-sm font-medium text-gray-600">Approved Date</p>
                  <p className="text-sm">{selectedBusiness.approvedDate}</p>
                </div>
              )}

              {selectedBusiness.status === 'rejected' && (
                <div>
                  <p className="text-sm font-medium text-gray-600">Rejected Date</p>
                  <p className="text-sm">{selectedBusiness.rejectedDate}</p>
                  <p className="text-sm font-medium text-gray-600 mt-2">Rejection Reason</p>
                  <p className="text-sm text-red-600">{selectedBusiness.rejectionReason}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setShowDetails(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}