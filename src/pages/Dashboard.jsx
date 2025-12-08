import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import StatCard from '../components/dashboard/StatCard';
import DataTable from '../components/dashboard/DataTable';
import { 
  DollarSign, 
  ShoppingCart, 
  Users, 
  Package,
  ArrowUpRight,
  Calendar
} from 'lucide-react';
import { 
  AreaChart,
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { analyticsApi } from '../api/analytics';

export default function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [salesData, setSalesData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all dashboard data
      const [overviewRes, salesRes, productsRes, ordersRes] = await Promise.all([
        analyticsApi.getOverview(),
        analyticsApi.getSales(),
        analyticsApi.getProducts(),
        analyticsApi.getOrders()
      ]);

      setOverview(overviewRes.data);
      setSalesData(salesRes.data.salesByMonth || []);
      setTopProducts(productsRes.data.topProducts || []);
      setRecentOrders(ordersRes.data.recentOrders || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const orderColumns = [
    { key: 'id', label: 'Order ID' },
    { key: 'customerName', label: 'Customer' },
    { 
      key: 'status', 
      label: 'Status',
      render: (row) => {
        const statusColors = {
          COMPLETED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
          PENDING: 'bg-amber-100 text-amber-700 border-amber-200',
          PROCESSING: 'bg-blue-100 text-blue-700 border-blue-200',
          CANCELLED: 'bg-red-100 text-red-700 border-red-200'
        };
        return (
          <span className={`px-3 py-1 text-xs font-medium rounded-full border ${statusColors[row.status] || 'bg-gray-100 text-gray-700'}`}>
            {row.status}
          </span>
        );
      }
    },
    { 
      key: 'total', 
      label: 'Amount',
      render: (row) => `$${row.total?.toFixed(2) || '0.00'}`
    },
    { 
      key: 'createdAt', 
      label: 'Date',
      render: (row) => new Date(row.createdAt).toLocaleDateString()
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Dashboard Overview
          </h1>
          <p className="text-gray-600">
            Welcome back! Here's what's happening with your store today.
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl shadow-lg shadow-emerald-500/25 transition-all">
          <Calendar className="w-4 h-4" />
          Last 30 Days
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Revenue"
          value={`$${overview?.totalRevenue?.toLocaleString() || '0'}`}
          change={overview?.revenueChange || '+0%'}
          trend={overview?.revenueChange?.startsWith('-') ? 'down' : 'up'}
          icon={DollarSign}
          color="emerald"
        />
        <StatCard
          title="Total Orders"
          value={overview?.totalOrders?.toLocaleString() || '0'}
          change={overview?.ordersChange || '+0%'}
          trend={overview?.ordersChange?.startsWith('-') ? 'down' : 'up'}
          icon={ShoppingCart}
          color="blue"
        />
        <StatCard
          title="Total Customers"
          value={overview?.totalCustomers?.toLocaleString() || '0'}
          change={overview?.customersChange || '+0%'}
          trend={overview?.customersChange?.startsWith('-') ? 'down' : 'up'}
          icon={Users}
          color="purple"
        />
        <StatCard
          title="Products"
          value={overview?.totalProducts?.toLocaleString() || '0'}
          change={overview?.productsChange || '+0%'}
          trend={overview?.productsChange?.startsWith('-') ? 'down' : 'up'}
          icon={Package}
          color="orange"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                Revenue Overview
              </h3>
              <p className="text-sm text-gray-600">
                Monthly revenue for the last 6 months
              </p>
            </div>
            <div className="flex items-center gap-2 text-emerald-600">
              <ArrowUpRight className="w-5 h-5" />
              <span className="text-sm font-semibold">{overview?.revenueChange || '+0%'}</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={salesData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
              <XAxis dataKey="month" stroke="#9ca3af" style={{ fontSize: '12px' }} />
              <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '12px'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#10b981" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Top Products */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-6">
            Top Products
          </h3>
          <div className="space-y-4">
            {topProducts.length > 0 ? (
              topProducts.slice(0, 4).map((product, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 mb-1">
                      {product.name}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">
                        {product.sales || 0} sales
                      </span>
                      <span className="text-xs text-emerald-600 font-medium">
                        ${product.revenue?.toLocaleString() || '0'}
                      </span>
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center">
                    <Package className="w-5 h-5 text-emerald-600" />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">No products data available</p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Recent Orders */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            Recent Orders
          </h3>
          <button className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 border border-gray-200 rounded-xl transition-colors">
            View All
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
        {recentOrders.length > 0 ? (
          <DataTable columns={orderColumns} data={recentOrders} />
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
            <p className="text-gray-500">No recent orders</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}