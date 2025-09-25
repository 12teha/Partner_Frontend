import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import {
  Home,
  ArrowLeft,
  FileText,
  Menu,
  HelpCircle,
  Bell,
  Building2,
  IndianRupee,
  TrendingUp,
  Clock,
  Plus,
  Settings,
  Gift,
  User,
  LogOut,
  X,
  Mail,
  Phone,
  MessageSquare,
  UserCheck
} from 'lucide-react';
import { apiService } from '../services/api';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { BottomNavigation } from './atoms/BottomNavigation';
import { FAQDialog } from './atoms/FAQDialog';

interface HomePageProps {
  onNavigate: (screen: string) => void;
  isOnboardingComplete?: boolean;
}

export function HomePage({ onNavigate, isOnboardingComplete = false }: HomePageProps) {
  const [selectedPeriod, setSelectedPeriod] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showBurgerMenu, setShowBurgerMenu] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showHelpDialog, setShowHelpDialog] = useState(false);
  const [showFAQ, setShowFAQ] = useState(false);

  // Dashboard data state
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [partnerStatusData, setPartnerStatusData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Load dashboard data on component mount
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      setError('');

      // Load dashboard data, partner status, and onboarded businesses
      const [dashboardData, statusData, businessesData] = await Promise.all([
        apiService.getDashboard().catch(err => {
          console.warn('Dashboard API failed:', err);
          return null;
        }),
        apiService.getPartnerStatus().catch(err => {
          console.warn('Partner status API failed:', err);
          return { status: 'pending', adminControlled: false };
        }),
        apiService.getOnboardedBusinesses().catch(err => {
          console.warn('Onboarded businesses API failed:', err);
          return { businesses: [] };
        })
      ]);

      // Merge businesses data into dashboard data
      const enhancedDashboardData = {
        ...dashboardData,
        businessesData: businessesData
      };

      setDashboardData(enhancedDashboardData);
      setPartnerStatusData(statusData);

    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  // Get partner name from dashboard data or fallback to mock
  const getPartnerName = () => {
    if (dashboardData?.partner) {
      // Try different possible field names within partner object
      const partnerName =
        dashboardData.partner.name ||
        dashboardData.partner.userName ||
        dashboardData.partner.fullName ||
        dashboardData.partner.partnerName ||
        dashboardData.partner.displayName;

      if (partnerName) {
        return partnerName;
      }
    }

    // Fallback to mock name
    const indianNames = ['Nandan', 'Tejas', 'Priya', 'Arjun', 'Anita', 'Rajesh', 'Sanya', 'Vikram'];
    return indianNames[Math.floor(Math.random() * indianNames.length)];
  };

  // Get partner status from admin API or fallback
  const getPartnerStatus = () => {
    // Use real admin-controlled status first
    if (partnerStatusData?.status) {
      const status = partnerStatusData.status.toLowerCase();
      // Map admin status values to display values
      switch (status) {
        case 'approved':
        case 'active':
          return 'approved';
        case 'rejected':
        case 'inactive':
          return 'rejected';
        case 'pending':
        default:
          return 'pending';
      }
    }

    // Fallback to dashboard data
    if (dashboardData?.partner) {
      const status =
        dashboardData.partner.partnerStatus ||
        dashboardData.partner.status ||
        dashboardData.partner.approvalStatus ||
        dashboardData.partner.verificationStatus ||
        dashboardData.partnerStatus ||
        dashboardData.status ||
        dashboardData.approvalStatus;

      if (status) {
        return status.toLowerCase();
      }
    }

    // Default to pending
    return 'pending';
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'approved':
        return {
          text: 'Approved',
          icon: '✅',
          bgColor: 'bg-green-100',
          textColor: 'text-green-800',
          borderColor: 'border-green-300',
          message: 'Your partner account has been approved! You can now onboard businesses.'
        };
      case 'rejected':
        return {
          text: 'Rejected',
          icon: '❌',
          bgColor: 'bg-red-100',
          textColor: 'text-red-800',
          borderColor: 'border-red-300',
          message: 'Your partner application was rejected. Please contact support for more information.'
        };
      default: // pending
        return {
          text: 'Pending',
          icon: '⏳',
          bgColor: 'bg-yellow-100',
          textColor: 'text-yellow-800',
          borderColor: 'border-yellow-300',
          message: 'Your partner application is under review. We will notify you once approved.'
        };
    }
  };


  // Get stats from dashboard data or use fallback
  const getStats = () => {
    if (dashboardData) {
      // Get real business count from onboarded businesses API
      let totalBusinesses = 0;
      if (dashboardData.businessesData) {
        const businessesArray =
          dashboardData.businessesData.business ||  // API returns 'business' not 'businesses'
          dashboardData.businessesData.businesses ||
          dashboardData.businessesData.data ||
          (Array.isArray(dashboardData.businessesData) ? dashboardData.businessesData : []);
        totalBusinesses = businessesArray.length;
      }

      // Fallback to dashboard stats if businesses API didn't provide data
      if (totalBusinesses === 0) {
        totalBusinesses =
          dashboardData.stats?.totalBusinesses ||
          dashboardData.totalBusinesses ||
          dashboardData.businessCount ||
          dashboardData.businesses?.length ||
          dashboardData.data?.totalBusinesses ||
          0;
      }

      // Try different possible structures for revenue
      const totalRevenue =
        dashboardData.stats?.totalRevenue ||
        dashboardData.totalRevenue ||
        dashboardData.revenue ||
        dashboardData.data?.totalRevenue ||
        0;

      // Try different possible structures for commissions
      const weeklyCommissions =
        dashboardData.stats?.weeklyCommissions ||
        dashboardData.weeklyCommissions ||
        dashboardData.commissions?.total ||
        dashboardData.commissions?.weekly ||
        dashboardData.data?.weeklyCommissions ||
        0;

      return [
        {
          title: 'Total Onboarding Business',
          value: totalBusinesses.toString(),
          icon: Building2,
          color: 'text-blue-600',
          bgColor: 'bg-blue-100'
        },
        {
          title: 'Total Revenue',
          value: totalRevenue ? `₹${Number(totalRevenue).toLocaleString()}` : '₹0',
          icon: IndianRupee,
          color: 'text-green-600',
          bgColor: 'bg-green-100'
        },
        {
          title: 'This Week Commissions',
          value: weeklyCommissions ? `₹${Number(weeklyCommissions).toLocaleString()}` : '₹0',
          icon: TrendingUp,
          color: 'text-purple-600',
          bgColor: 'bg-purple-100'
        }
      ];
    }

    // Fallback mock data
    return [
      {
        title: 'Total Onboarding Business',
        value: '1,247',
        icon: Building2,
        color: 'text-blue-600',
        bgColor: 'bg-blue-100'
      },
      {
        title: 'Total Revenue',
        value: '₹2,45,890',
        icon: IndianRupee,
        color: 'text-green-600',
        bgColor: 'bg-green-100'
      },
      {
        title: 'This Week Commissions',
        value: '₹45,670',
        icon: TrendingUp,
        color: 'text-purple-600',
        bgColor: 'bg-purple-100'
      }
    ];
  };

  const stats = getStats();

  // Refresh partner status from admin API
  const refreshPartnerStatus = async () => {
    try {
      console.log('🔄 Manually refreshing partner status...');
      setIsLoading(true);
      const statusData = await apiService.getPartnerStatus();
      setPartnerStatusData(statusData);
      console.log('✅ Partner status refreshed:', statusData);
    } catch (error) {
      console.error('❌ Failed to refresh partner status:', error);
      setError('Failed to refresh partner status');
    } finally {
      setIsLoading(false);
    }
  };

  const actionButtons = [
    {
      title: 'Create Business',
      icon: Plus,
      color: 'bg-primary',
      action: () => onNavigate('create-business')
    },
    {
      title: 'Manage Business',
      icon: Settings,
      color: 'bg-blue-600',
      action: () => onNavigate('manage-business')
    },
    {
      title: 'Create Offers',
      icon: Gift,
      color: 'bg-green-600',
      action: () => onNavigate('create-offers')
    },
    {
      title: 'View Offers',
      icon: FileText,
      color: 'bg-purple-600',
      action: () => onNavigate('manage-offers')
    },
    {
      title: 'Refresh Status',
      icon: UserCheck,
      color: 'bg-teal-600',
      action: refreshPartnerStatus
    }
  ];



  const burgerMenuItems = [
    {
      title: 'Profile',
      icon: User,
      action: () => {
        setShowBurgerMenu(false);
        onNavigate('profile');
      }
    },
    {
      title: 'Logout',
      icon: LogOut,
      action: () => {
        setShowBurgerMenu(false);
        setShowLogoutDialog(true);
      }
    },
    {
      title: 'FAQ',
      icon: MessageSquare,
      action: () => {
        setShowBurgerMenu(false);
        setShowFAQ(true);
      }
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white shadow-sm p-4 flex items-center justify-between"
      >
        <Button variant="ghost" size="sm" className="p-2" onClick={() => setShowBurgerMenu(true)}>
          <Menu className="w-6 h-6 text-primary" />
        </Button>
        
        <h1 className="text-xl font-semibold">
          Partner Dashboard
        </h1>
        
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="p-2" onClick={() => setShowHelpDialog(true)}>
            <HelpCircle className="w-6 h-6 text-primary" />
          </Button>
          <Button variant="ghost" size="sm" className="p-2 relative" onClick={() => onNavigate('home')}>
            <Bell className="w-6 h-6 text-primary" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
          </Button>
        </div>
      </motion.header>

      {/* Main Content */}
      <div className="p-4 pb-20">
        {/* Loading State */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-gradient-to-r from-gray-400 to-gray-500 text-white p-4 rounded-xl mb-6 animate-pulse"
          >
            <h2 className="text-lg mb-1">Loading Dashboard...</h2>
            <p className="text-sm text-white/90">Please wait while we fetch your data</p>
          </motion.div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-gradient-to-r from-red-500 to-red-600 text-white p-4 rounded-xl mb-6"
          >
            <h2 className="text-lg mb-1">Unable to load dashboard</h2>
            <p className="text-sm text-white/90 mb-2">{error}</p>
            <button
              onClick={loadDashboardData}
              className="text-sm bg-white/20 px-3 py-1 rounded-lg hover:bg-white/30 transition-colors"
            >
              Retry
            </button>
          </motion.div>
        )}

        {/* Welcome Message */}
        {!isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-gradient-to-r from-primary to-red-500 text-white p-4 rounded-xl mb-6"
          >
            <h2 className="text-lg mb-1">Welcome {getPartnerName()}!</h2>
            <p className="text-sm text-white/90">"Turn your connections into commissions"</p>
          </motion.div>
        )}

        {/* Partner Status */}
        {!isLoading && (() => {
          const status = getPartnerStatus();
          const statusConfig = getStatusConfig(status);

          return (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className={`${statusConfig.bgColor} ${statusConfig.borderColor} border-2 p-4 rounded-xl mb-6`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{statusConfig.icon}</span>
                  <h3 className={`font-semibold ${statusConfig.textColor}`}>
                    Partner Status: {statusConfig.text}
                  </h3>
                </div>
                {status === 'pending' && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className={`w-6 h-6 border-2 ${statusConfig.textColor.replace('text-', 'border-')} border-t-transparent rounded-full`}
                  />
                )}
              </div>
              <p className={`text-sm ${statusConfig.textColor} opacity-80`}>
                {statusConfig.message}
              </p>

              {/* Show admin control indicator */}
              {partnerStatusData?.adminControlled && (
                <div className="mt-2 flex items-center gap-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-xs text-blue-700">Admin Controlled</span>
                </div>
              )}

              {/* Show approval date if available */}
              {partnerStatusData?.approvalDate && status === 'approved' && (
                <div className="mt-2">
                  <span className="text-xs text-green-700">
                    Approved on: {new Date(partnerStatusData.approvalDate).toLocaleDateString()}
                  </span>
                </div>
              )}

              {/* Additional actions based on status */}
              {status === 'rejected' && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowHelpDialog(true)}
                  className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                >
                  Contact Support
                </motion.button>
              )}

              {status === 'pending' && (
                <div className="mt-3 flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={refreshPartnerStatus}
                    className="px-4 py-2 bg-yellow-600 text-orange-600 rounded-lg text-sm font-medium hover:bg-yellow-700 transition-colors"
                  >
                    Refresh Status
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowHelpDialog(true)}
                    className="px-4 py-2 bg-yellow-600 text-orange-600 rounded-lg text-sm font-medium hover:bg-yellow-700 transition-colors"
                  >
                    Contact Support
                  </motion.button>
                </div>
              )}
            </motion.div>
          );
        })()}

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-2 gap-4 mb-6"
        >
          {stats.map((stat, index) => (
            <Card key={index} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-800 mb-1">
                  {stat.value}
                </div>
                <div className="text-xs text-gray-600 leading-tight">
                  {stat.title}
                </div>
                {/* Date Range for Total Revenue */}
                {stat.title === 'Total Revenue' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    transition={{ duration: 0.3, delay: 0.5 }}
                    className="mt-3 pt-3 border-t border-gray-200"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        type="date"
                        value={fromDate}
                        onChange={(e) => setFromDate(e.target.value)}
                        className="text-xs h-8"
                        placeholder="From"
                      />
                      <Input
                        type="date"
                        value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                        className="text-xs h-8"
                        placeholder="To"
                      />
                    </div>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {/* Commission Breakdown */}
        {!isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="bg-white rounded-xl p-4 mb-6 shadow-sm"
          >
            <h3 className="text-lg mb-4 text-gray-800">Commission Details of the Week</h3>

            {/* Show message if no financial data available from API */}
            {dashboardData && (!dashboardData.commissions && !dashboardData.grossSales && !dashboardData.totalCommission) && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-700">
                  ℹ️ <strong>Note:</strong> The dashboard API doesn't include financial data yet.
                  Showing sample data below for demonstration.
                </p>
              </div>
            )}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Gross Sales</span>
                </div>
                <span className="font-semibold">
                  {(() => {
                    const grossSales =
                      dashboardData?.commissions?.grossSales ||
                      dashboardData?.grossSales ||
                      dashboardData?.sales?.gross ||
                      dashboardData?.data?.grossSales ||
                      dashboardData?.data?.commissions?.grossSales ||
                      dashboardData?.earnings?.gross ||
                      dashboardData?.financial?.grossSales ||
                      null;

                    if (grossSales !== null && grossSales !== undefined && grossSales !== 0) {
                      return `₹${Number(grossSales).toLocaleString()}`;
                    }

                    return '₹5,900';
                  })()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-sm">NET Sales (Gross - GST)</span>
                </div>
                <span className="font-semibold">
                  {(() => {
                    const netSales =
                      dashboardData?.commissions?.netSales ||
                      dashboardData?.netSales ||
                      dashboardData?.sales?.net ||
                      dashboardData?.data?.netSales ||
                      dashboardData?.data?.commissions?.netSales ||
                      dashboardData?.earnings?.net ||
                      dashboardData?.financial?.netSales ||
                      null;

                    if (netSales !== null && netSales !== undefined && netSales !== 0) {
                      return `₹${Number(netSales).toLocaleString()}`;
                    }

                    return '₹5,000';
                  })()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-primary rounded-full"></div>
                  <span className="text-sm">Commission (Net*40%)</span>
                </div>
                <span className="font-semibold text-primary">
                  {(() => {
                    const totalCommission =
                      dashboardData?.commissions?.totalCommission ||
                      dashboardData?.commissions?.total ||
                      dashboardData?.totalCommission ||
                      dashboardData?.commission ||
                      dashboardData?.data?.totalCommission ||
                      dashboardData?.data?.commissions?.totalCommission ||
                      dashboardData?.earnings?.commission ||
                      dashboardData?.financial?.commission ||
                      null;

                    if (totalCommission !== null && totalCommission !== undefined && totalCommission !== 0) {
                      return `₹${Number(totalCommission).toLocaleString()}`;
                    }

                    return '₹2,000';
                  })()}
                </span>
              </div>
            </div>

            {/* Moving text */}
            <div className="mt-4 overflow-hidden">
              <motion.div
                animate={{ x: [300, -300] }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                className="text-sm text-gray-600 whitespace-nowrap"
              >
                Note: No waiting for months — get your commissions every Week!
              </motion.div>
            </div>
          </motion.div>
        )}


        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="grid grid-cols-2 gap-4"
        >
          {actionButtons.map((button, index) => (
            <motion.button
              key={index}
              onClick={button.action}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`${button.color} text-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200`}
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mb-3">
                  <button.icon className="w-6 h-6" />
                </div>
                <span className="font-medium">{button.title}</span>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation
        onHome={() => onNavigate('home')}
        onBack={() => window.history.back()}
        onProfile={() => onNavigate('profile')}
        currentPage="home"
      />

      {/* Burger Menu */}
      {showBurgerMenu && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50"
          onClick={() => setShowBurgerMenu(false)}
        >
          <motion.div
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="bg-white h-full w-80 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-800">Menu</h2>
                <Button variant="ghost" size="sm" onClick={() => setShowBurgerMenu(false)}>
                  <X className="w-6 h-6" />
                </Button>
              </div>
            </div>
            
            <div className="p-4">
              {burgerMenuItems.map((item, index) => (
                <motion.button
                  key={index}
                  onClick={item.action}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center gap-4 p-4 rounded-lg hover:bg-gray-100 transition-colors mb-2"
                >
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="font-medium text-gray-700">{item.title}</span>
                </motion.button>
              ))}
              
              {/* Support Info */}
              <div className="border-t pt-4 space-y-3">
                <motion.button
                  onClick={burgerMenuItems[2].action}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center gap-4 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <MessageSquare className="w-5 h-5 text-primary" />
                  <span className="font-medium text-gray-700">FAQ</span>
                </motion.button>
                
                
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Mail className="w-4 h-4 text-primary" />
                  <span className="text-sm text-gray-600">support@offerbeez.in</span>
                </div>
                
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Phone className="w-4 h-4 text-primary" />
                  <span className="text-sm text-gray-600">+91 9008522366</span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Logout Confirmation Dialog */}
      <Dialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Logout Confirmation</DialogTitle>
            <DialogDescription>
              Are you sure you want to logout from OfferBeez?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setShowLogoutDialog(false)}>
              No
            </Button>
            <Button 
              className="bg-primary hover:bg-primary/90"
              onClick={() => {
                setShowLogoutDialog(false);
                onNavigate('welcome');
              }}
            >
              Yes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Help Dialog */}
      <Dialog open={showHelpDialog} onOpenChange={setShowHelpDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Contact Support</DialogTitle>
            <DialogDescription>
              Get help with OfferBeez - Contact our support team for any queries
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Mail className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium">Support Email</p>
                <p className="text-sm text-gray-600">support@offerbeez.in</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Phone className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium">Support Phone</p>
                <p className="text-sm text-gray-600">+91 9008522366</p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowHelpDialog(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>



      {/* FAQ Dialog */}
      <FAQDialog open={showFAQ} onOpenChange={setShowFAQ} />
    </div>
  );
}