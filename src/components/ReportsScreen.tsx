import { motion } from 'motion/react';
import { ArrowLeft, TrendingUp, Award, Target, Calendar } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

interface ReportsScreenProps {
  onBack: () => void;
}

export function ReportsScreen({ onBack }: ReportsScreenProps) {
  const userStats = {
    name: 'John Doe',
    totalBusinesses: 15,
    activeOffers: 8,
    monthlyRevenue: 45670,
    performanceScore: 85
  };

  const performanceMetrics = [
    {
      title: 'Business Onboarding',
      current: 15,
      target: 20,
      percentage: 75,
      icon: Target
    },
    {
      title: 'Offer Success Rate',
      current: 85,
      target: 100,
      percentage: 85,
      icon: TrendingUp
    },
    {
      title: 'Customer Satisfaction',
      current: 92,
      target: 100,
      percentage: 92,
      icon: Award
    }
  ];

  const monthlyData = [
    { month: 'Jan', revenue: 25000, businesses: 8 },
    { month: 'Feb', revenue: 32000, businesses: 12 },
    { month: 'Mar', revenue: 45670, businesses: 15 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <h1 className="text-lg font-semibold">Reports</h1>
        <div className="w-10" />
      </div>

      <div className="p-4 space-y-6">
        {/* User Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Card className="bg-gradient-to-r from-pink-600 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage src="/placeholder-avatar.jpg" alt={userStats.name} />
                  <AvatarFallback className="text-lg bg-white/20">
                    {userStats.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h2 className="text-xl font-semibold mb-1">{userStats.name}</h2>
                  <p className="text-white/90 text-sm">Partner Performance Report</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">{userStats.performanceScore}%</div>
                  <div className="text-white/90 text-sm">Overall Score</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Performance Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Work Performance Indicators
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {performanceMetrics.map((metric, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <metric.icon className="w-4 h-4 text-gray-600" />
                      <span className="font-medium text-gray-800">{metric.title}</span>
                    </div>
                    <span className="text-sm text-gray-600">
                      {metric.current}/{metric.target}
                    </span>
                  </div>
                  <Progress value={metric.percentage} className="h-2" />
                  <div className="text-xs text-gray-500 text-right">
                    {metric.percentage}% achieved
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-2 gap-4"
        >
          <Card>
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-gray-800 mb-1">
                {userStats.totalBusinesses}
              </div>
              <div className="text-sm text-gray-600">Total Businesses</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Award className="w-6 h-6 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-gray-800 mb-1">
                {userStats.activeOffers}
              </div>
              <div className="text-sm text-gray-600">Active Offers</div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Monthly Revenue */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Monthly Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {monthlyData.map((data, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-pink-100 to-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium">{data.month}</span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-800">₹{data.revenue.toLocaleString()}</div>
                        <div className="text-sm text-gray-600">{data.businesses} businesses</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-green-600">
                        {index > 0 ? `+${Math.round(((data.revenue - monthlyData[index-1].revenue) / monthlyData[index-1].revenue) * 100)}%` : '--'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}