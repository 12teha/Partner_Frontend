import { motion } from 'motion/react';
import { useState } from 'react';
import { ArrowLeft, FileText, Clock, CheckCircle, XCircle, Edit, Eye, BarChart3 } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { BackButton } from './atoms/BackButton';
import { BottomNavigation } from './atoms/BottomNavigation';

interface ManageOffersProps {
  onBack: () => void;
}

export function ManageOffers({ onBack }: ManageOffersProps) {
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedOffer, setSelectedOffer] = useState<any>(null);
  const [showDetails, setShowDetails] = useState(false);

  const offers = {
    pending: [
      { 
        id: 3, 
        title: 'Food Festival Special', 
        business: 'Food Corner', 
        category: 'Food & Beverage',
        originalPrice: 500,
        discountedPrice: 350,
        status: 'pending',
        description: 'Special discount on all food items during the festival season.',
        submittedDate: '2024-01-20',
        validFrom: '2024-02-01',
        validTo: '2024-02-15'
      },
      { 
        id: 7, 
        title: 'Winter Fashion Sale', 
        business: 'Fashion Hub', 
        category: 'Fashions',
        originalPrice: 3000,
        discountedPrice: 2100,
        status: 'pending',
        description: 'Exclusive winter collection at discounted prices.',
        submittedDate: '2024-01-22',
        validFrom: '2024-02-05',
        validTo: '2024-02-20'
      }
    ],
    approved: [
      { 
        id: 4, 
        title: 'Auto Parts Discount', 
        business: 'Auto Parts Store', 
        category: 'Automobiles',
        originalPrice: 5000,
        discountedPrice: 4000,
        status: 'approved',
        description: 'Get best deals on genuine auto parts and accessories.',
        approvedDate: '2024-01-18',
        validFrom: '2024-01-25',
        validTo: '2024-02-10',
        views: 1250,
        clicks: 89
      },
      { 
        id: 5, 
        title: 'Jewelry Collection Sale', 
        business: 'Jewelry Mart', 
        category: 'Jewelry',
        originalPrice: 25000,
        discountedPrice: 20000,
        status: 'approved',
        description: 'Premium jewelry collection with guaranteed quality.',
        approvedDate: '2024-01-15',
        validFrom: '2024-01-20',
        validTo: '2024-02-05',
        views: 2100,
        clicks: 156
      }
    ],
    rejected: [
      { 
        id: 6, 
        title: 'Invalid Offer Example', 
        business: 'Test Business', 
        category: 'Others',
        originalPrice: 1000,
        discountedPrice: 800,
        status: 'rejected',
        description: 'This offer was rejected due to policy violations.',
        rejectedDate: '2024-01-19',
        rejectionReason: 'Offer details do not comply with platform guidelines'
      }
    ]
  };

  const handleViewDetails = (offer: any) => {
    setSelectedOffer(offer);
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

  const currentOffers = offers[activeTab as keyof typeof offers];

  return (
    <div className="min-h-screen bg-background">
      <BackButton onClick={onBack} />
      
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-center">
        <h1 className="text-lg font-semibold">View Offers</h1>
      </div>

      <div className="p-4">
        {/* Status Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex gap-2 mb-6 overflow-x-auto pb-2"
        >
          {[
            { key: 'pending', label: 'Pending', icon: Clock },
            { key: 'approved', label: 'Approved', icon: CheckCircle },
            { key: 'rejected', label: 'Rejected', icon: XCircle }
          ].map((tab) => (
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
              {tab.label}
            </Button>
          ))}
        </motion.div>

        {/* Offers List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="space-y-4"
        >
          {currentOffers.length > 0 ? (
            currentOffers.map((offer, index) => (
              <motion.div
                key={offer.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 mb-1">{offer.title}</h3>
                        <p className="text-sm text-gray-600 mb-1">Business: {offer.business}</p>
                        <p className="text-sm text-gray-600 mb-2">Category: {offer.category}</p>
                        
                        <div className="flex items-center gap-4">
                          <div className="text-sm">
                            <span className="text-gray-500 line-through">₹{offer.originalPrice}</span>
                            <span className="ml-2 font-semibold text-green-600">₹{offer.discountedPrice}</span>
                          </div>
                          <div className="text-sm font-medium text-pink-600">
                            {Math.round(((offer.originalPrice - offer.discountedPrice) / offer.originalPrice) * 100)}% OFF
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {getStatusIcon(offer.status)}
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(offer.status)}`}>
                          {offer.status.charAt(0).toUpperCase() + offer.status.slice(1)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleViewDetails(offer)}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="font-medium text-gray-800 mb-2">No offers found</h3>
              <p className="text-gray-600 text-sm">
                No offers in this category yet. Create your first offer to get started.
              </p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation
        onHome={() => onBack()}
        onBack={onBack}
        onReports={() => {}}
      />

      {/* Offer Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-md max-h-96">
          <DialogHeader>
            <DialogTitle>Offer Details</DialogTitle>
            <DialogDescription>
              View comprehensive details about the selected offer including pricing and status.
            </DialogDescription>
          </DialogHeader>
          {selectedOffer && (
            <div className="space-y-4 max-h-64 overflow-y-auto">
              <div>
                <p className="text-sm font-medium text-gray-600">Offer Title</p>
                <p className="text-sm">{selectedOffer.title}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-600">Business</p>
                <p className="text-sm">{selectedOffer.business}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-600">Category</p>
                <p className="text-sm">{selectedOffer.category}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-600">Description</p>
                <p className="text-sm">{selectedOffer.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Original Price</p>
                  <p className="text-sm line-through text-gray-500">₹{selectedOffer.originalPrice}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Offer Price</p>
                  <p className="text-sm font-semibold text-green-600">₹{selectedOffer.discountedPrice}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-600">Discount</p>
                <p className="text-sm font-medium text-primary">
                  {Math.round(((selectedOffer.originalPrice - selectedOffer.discountedPrice) / selectedOffer.originalPrice) * 100)}% OFF
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Valid From</p>
                  <p className="text-sm">{selectedOffer.validFrom}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Valid To</p>
                  <p className="text-sm">{selectedOffer.validTo}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedOffer.status)}`}>
                  {selectedOffer.status.charAt(0).toUpperCase() + selectedOffer.status.slice(1)}
                </span>
                {getStatusIcon(selectedOffer.status)}
              </div>

              {selectedOffer.status === 'pending' && (
                <div>
                  <p className="text-sm font-medium text-gray-600">Submitted Date</p>
                  <p className="text-sm">{selectedOffer.submittedDate}</p>
                </div>
              )}

              {selectedOffer.status === 'approved' && (
                <>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Approved Date</p>
                    <p className="text-sm">{selectedOffer.approvedDate}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Views</p>
                      <p className="text-sm font-semibold">{selectedOffer.views}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Clicks</p>
                      <p className="text-sm font-semibold">{selectedOffer.clicks}</p>
                    </div>
                  </div>
                </>
              )}

              {selectedOffer.status === 'rejected' && (
                <div>
                  <p className="text-sm font-medium text-gray-600">Rejected Date</p>
                  <p className="text-sm">{selectedOffer.rejectedDate}</p>
                  <p className="text-sm font-medium text-gray-600 mt-2">Rejection Reason</p>
                  <p className="text-sm text-red-600">{selectedOffer.rejectionReason}</p>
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