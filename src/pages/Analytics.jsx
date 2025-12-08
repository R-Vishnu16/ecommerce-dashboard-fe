import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Download,
  DollarSign,
  ShoppingCart,
  Users,
  Eye,
  Package,
  BarChart3,
  RefreshCcw
} from 'lucide-react';
import { 
  LineChart, 
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { analyticsApi } from '../api/analytics';

const COLORS = ['#10b981', '#3b82f6', '#a855f7', '#f59e0b', '#6b7280'];

export default function Analytics() {
  const [period, setPeriod] = useState('30days');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    overview: null,
    sales: null,
    products: null,
    customers: null,
    inventory: null,
    orders: null,
    returns: null
  });

  const { user } = useSelector((state) => state.auth);
  const role = user?.role;

  // Role definitions
  const ROLES = {
    SUPER_ADMIN: 'SUPER_ADMIN',
    FINANCE_ANALYST: 'FINANCE_ANALYST',
    PRODUCT_MANAGER: 'PRODUCT_MANAGER',
    ORDER_MANAGER: 'ORDER_MANAGER',
    INVENTORY_MANAGER: 'INVENTORY_MANAGER'
  };

  // Check access permissions
  const canAccess = (allowedRoles) => {
    return allowedRoles.includes(role) || role === ROLES.SUPER_ADMIN;
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const promises = [];
        
        // Always fetch overview
        promises.push(analyticsApi.getOverview(period).then(res => ({ key: 'overview', val: res.data })));

        if (canAccess([ROLES.FINANCE_ANALYST])) {
          promises.push(analyticsApi.getSales(period).then(res => ({ key: 'sales', val: res.data })));
        }
        if (canAccess([ROLES.PRODUCT_MANAGER, ROLES.FINANCE_ANALYST])) {
          promises.push(analyticsApi.getProducts(period).then(res => ({ key: 'products', val: res.data })));
        }
        if (canAccess([ROLES.FINANCE_ANALYST])) {
          promises.push(analyticsApi.getCustomers(period).then(res => ({ key: 'customers', val: res.data })));
        }
        if (canAccess([ROLES.INVENTORY_MANAGER, ROLES.FINANCE_ANALYST])) {
          promises.push(analyticsApi.getInventory().then(res => ({ key: 'inventory', val: res.data })));
        }
        if (canAccess([ROLES.ORDER_MANAGER, ROLES.FINANCE_ANALYST])) {
          promises.push(analyticsApi.getOrders(period).then(res => ({ key: 'orders', val: res.data })));
        }
        if (canAccess([ROLES.FINANCE_ANALYST])) {
          promises.push(analyticsApi.getReturns(period).then(res => ({ key: 'returns', val: res.data })));
        }

        const results = await Promise.all(promises);
        const newData = { ...data };
        results.forEach(({ key, val }) => {
          newData[key] = val;
        });
        setData(newData);
      } catch (error) {
        console.error("Failed to fetch analytics data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [period, role]);

  if (loading) {
    return <div className="flex items-center justify-center h-96">Loading analytics...</div>;
  }

  // Helper to safely access data
  const products = data.products || {};
  const customers = data.customers || {};
  const inventory = data.inventory || {};
  const orders = data.orders || {};
  const returns = data.returns || {};
  const sales = data.sales || {};

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Analytics & Reports
          </h1>
          <p className="text-gray-600">
            Track your store's performance and insights
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2">
            <Calendar className="w-4 h-4" />
            Last 30 Days
          </Button>
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-white border border-gray-200 p-1 flex-wrap h-auto">
          <TabsTrigger value="overview" className="gap-2">
            <BarChart3 className="w-4 h-4" />
            Overview
          </TabsTrigger>
          
          {canAccess([ROLES.FINANCE_ANALYST]) && (
            <TabsTrigger value="sales" className="gap-2">
              <DollarSign className="w-4 h-4" />
              Sales
            </TabsTrigger>
          )}
          
          {canAccess([ROLES.PRODUCT_MANAGER, ROLES.FINANCE_ANALYST]) && (
            <TabsTrigger value="products" className="gap-2">
              <Package className="w-4 h-4" />
              Products
            </TabsTrigger>
          )}
          
          {canAccess([ROLES.FINANCE_ANALYST]) && (
            <TabsTrigger value="customers" className="gap-2">
              <Users className="w-4 h-4" />
              Customers
            </TabsTrigger>
          )}
          
          {canAccess([ROLES.INVENTORY_MANAGER, ROLES.FINANCE_ANALYST]) && (
            <TabsTrigger value="inventory" className="gap-2">
              <Package className="w-4 h-4" />
              Inventory
            </TabsTrigger>
          )}
          
          {canAccess([ROLES.ORDER_MANAGER, ROLES.FINANCE_ANALYST]) && (
            <TabsTrigger value="orders" className="gap-2">
              <ShoppingCart className="w-4 h-4" />
              Orders
            </TabsTrigger>
          )}
          
          {canAccess([ROLES.FINANCE_ANALYST]) && (
            <TabsTrigger value="returns" className="gap-2">
              <RefreshCcw className="w-4 h-4" />
              Returns
            </TabsTrigger>
          )}
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-8">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    Total Revenue
                  </p>
                  <h3 className="text-3xl font-bold text-gray-900">
                    ${data.overview?.totalRevenue?.toLocaleString() || 0}
                  </h3>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    Total Orders
                  </p>
                  <h3 className="text-3xl font-bold text-gray-900">
                    {data.overview?.totalOrders?.toLocaleString() || 0}
                  </h3>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 shadow-lg">
                  <ShoppingCart className="w-6 h-6 text-white" />
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    Total Customers
                  </p>
                  <h3 className="text-3xl font-bold text-gray-900">
                    {data.overview?.totalCustomers?.toLocaleString() || 0}
                  </h3>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 shadow-lg">
                  <Users className="w-6 h-6 text-white" />
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    Total Products
                  </p>
                  <h3 className="text-3xl font-bold text-gray-900">
                    {data.overview?.totalProducts?.toLocaleString() || 0}
                  </h3>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 shadow-lg">
                  <Package className="w-6 h-6 text-white" />
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    Site Visitors
                  </p>
                  <h3 className="text-3xl font-bold text-gray-900">
                    {data.overview?.totalVisitors?.toLocaleString() || 0}
                  </h3>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg">
                  <Eye className="w-6 h-6 text-white" />
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    Conversion Rate
                  </p>
                  <h3 className="text-3xl font-bold text-gray-900">
                    {data.overview?.conversionRate?.toFixed(2) || 0}%
                  </h3>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-br from-rose-500 to-red-600 shadow-lg">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sales Trend */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
            >
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  Sales Trend
                </h3>
                <p className="text-sm text-gray-600">
                  Monthly sales and visitor metrics
                </p>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={data.overview?.salesTrend || []}>
                  <defs>
                    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="visitorsGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis dataKey="month" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      color: '#1f2937',
                      fontSize: '12px'
                    }}
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="#10b981" 
                    strokeWidth={3}
                    fill="url(#salesGradient)" 
                    name="Sales ($)"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="visitors" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    fill="url(#visitorsGradient)" 
                    name="Visitors"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Category Distribution */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
            >
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  Sales by Category
                </h3>
                <p className="text-sm text-gray-600">
                  Distribution across categories
                </p>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={data.overview?.categoryData || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {(data.overview?.categoryData || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      color: '#1f2937',
                      fontSize: '12px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {(data.overview?.categoryData || []).map((category, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="text-sm text-gray-700">
                        {category.name}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">
                      {category.value}%
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Regional Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Regional Performance */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
            >
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  Regional Performance
                </h3>
                <p className="text-sm text-gray-600">
                  Sales breakdown by geographic region
                </p>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.overview?.regionalPerformance || []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis type="number" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                  <YAxis type="category" dataKey="region" stroke="#9ca3af" style={{ fontSize: '12px' }} width={100} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      color: '#1f2937',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="sales" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Sales ($)" />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Product Orders by Region */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
            >
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  Product Orders by Region
                </h3>
                <p className="text-sm text-gray-600">
                  Category breakdown across regions
                </p>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.overview?.productOrdersByRegion || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis 
                    dataKey="region" 
                    stroke="#9ca3af" 
                    style={{ fontSize: '10px' }} 
                    angle={-15} 
                    textAnchor="end" 
                    height={60} 
                  />
                  <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      color: '#1f2937',
                      fontSize: '12px'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="electronics" stackId="a" fill="#10b981" name="Electronics" />
                  <Bar dataKey="clothing" stackId="a" fill="#3b82f6" name="Clothing" />
                  <Bar dataKey="homeGarden" stackId="a" fill="#a855f7" name="Home & Garden" />
                  <Bar dataKey="sports" stackId="a" fill="#f59e0b" name="Sports" />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          </div>
        </TabsContent>

        {/* Sales Tab */}
        <TabsContent value="sales" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Gross Sales</p>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">${sales.grossSales?.toLocaleString() || 0}</h3>
              <p className="text-sm text-emerald-600">+22.5% from last period</p>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Net Sales</p>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">${sales.netSales?.toLocaleString() || 0}</h3>
              <p className="text-sm text-emerald-600">+18.2% from last period</p>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Avg Order Value</p>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">${sales.avgOrderValue?.toFixed(2) || 0}</h3>
              <p className="text-sm text-emerald-600">+8.3% from last period</p>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Profit Margin</p>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">{sales.profitMargin || 0}%</h3>
              <p className="text-sm text-emerald-600">+3.2% from last period</p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Sales Performance</h3>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={sales.salesTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis dataKey="month" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#1f2937' }} />
                  <Bar dataKey="sales" fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Revenue by Channel</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={sales.revenueByChannel || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {(sales.revenueByChannel || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#1f2937' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {(sales.revenueByChannel || []).map((channel, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      <span className="text-sm text-gray-700">{channel.name}</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">${channel.amount?.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Products Tab */}
        <TabsContent value="products" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Total Products</p>
              <h3 className="text-3xl font-bold text-gray-900">{products.totalProducts || 0}</h3>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Best Seller</p>
              <h3 className="text-lg font-bold text-gray-900">{products.bestSeller?.name || 'N/A'}</h3>
              <p className="text-sm text-gray-500">{products.bestSeller?.sales || 0} units sold</p>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Low Stock Items</p>
              <h3 className="text-3xl font-bold text-amber-600">{products.lowStock || 0}</h3>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Out of Stock</p>
              <h3 className="text-3xl font-bold text-red-600">{products.outOfStock || 0}</h3>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Top Performing Products</h3>
              <div className="space-y-4">
                {(products.topProducts || []).map((product, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold">
                        #{index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{product.name}</p>
                        <p className="text-sm text-gray-500">{product.sales} sales</p>
                      </div>
                    </div>
                    <p className="text-lg font-bold text-emerald-600">${product.revenue.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Sales by Category</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={products.categoryData || []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis type="number" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                  <YAxis type="category" dataKey="name" stroke="#9ca3af" style={{ fontSize: '12px' }} width={100} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#1f2937' }} />
                  <Bar dataKey="amount" fill="#3b82f6" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Product Performance Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={products.salesData || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                <XAxis dataKey="month" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#1f2937' }} />
                <Legend />
                <Line type="monotone" dataKey="sales" stroke="#10b981" strokeWidth={3} name="Sales" />
                <Line type="monotone" dataKey="visitors" stroke="#3b82f6" strokeWidth={3} name="Views" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>

        {/* Customers Tab */}
        <TabsContent value="customers" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Total Customers</p>
              <h3 className="text-3xl font-bold text-gray-900">{customers.totalCustomers?.toLocaleString() || 0}</h3>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">New Customers</p>
              <h3 className="text-3xl font-bold text-gray-900">{customers.newCustomers?.toLocaleString() || 0}</h3>
              <p className="text-sm text-gray-500">This month</p>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Returning Rate</p>
              <h3 className="text-3xl font-bold text-gray-900">{customers.returningRate?.toFixed(1) || 0}%</h3>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Avg Lifetime Value</p>
              <h3 className="text-3xl font-bold text-gray-900">${customers.avgLifetimeValue?.toLocaleString() || 0}</h3>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Customer Growth</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={customers.customerGrowthData || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis dataKey="month" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#1f2937' }} />
                  <Legend />
                  <Bar dataKey="new" fill="#3b82f6" radius={[8, 8, 0, 0]} name="New Customers" />
                  <Bar dataKey="returning" fill="#10b981" radius={[8, 8, 0, 0]} name="Returning Customers" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Customer Segments</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={customers.segmentDistribution || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {(customers.segmentDistribution || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#1f2937' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-3">
                {(customers.segmentDistribution || []).map((segment, index) => (
                   <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Badge className="bg-blue-100 text-blue-700">{segment.name}</Badge>
                    </div>
                    <span className="font-semibold text-gray-900">{segment.value} ({segment.percentage}%)</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Customer Acquisition vs Retention</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={customers.customerGrowthData || []}>
                <defs>
                  <linearGradient id="newCustomers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="returningCustomers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                <XAxis dataKey="month" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#1f2937' }} />
                <Legend />
                <Area type="monotone" dataKey="new" stroke="#3b82f6" strokeWidth={3} fill="url(#newCustomers)" name="New" />
                <Area type="monotone" dataKey="returning" stroke="#10b981" strokeWidth={3} fill="url(#returningCustomers)" name="Returning" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>

        {/* Inventory Tab */}
        <TabsContent value="inventory" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Total Inventory</p>
              <h3 className="text-3xl font-bold text-gray-900">{inventory.totalInventory?.toLocaleString() || 0}</h3>
              <p className="text-sm text-gray-500">Units in stock</p>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Inventory Value</p>
              <h3 className="text-3xl font-bold text-gray-900">${inventory.totalValue?.toLocaleString() || 0}</h3>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Low Stock Alerts</p>
              <h3 className="text-3xl font-bold text-amber-600">{inventory.lowStock || 0}</h3>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Out of Stock</p>
              <h3 className="text-3xl font-bold text-red-600">{inventory.outOfStock || 0}</h3>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Inventory Status</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-900">In Stock</span>
                    <span className="text-sm text-gray-500">{(inventory.totalInventory - inventory.lowStock - inventory.outOfStock) || 0} products</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '95%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-900">Low Stock</span>
                    <span className="text-sm text-gray-500">{inventory.lowStock || 0} products</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: '3.5%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-900">Out of Stock</span>
                    <span className="text-sm text-gray-500">{inventory.outOfStock || 0} products</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-red-500 rounded-full" style={{ width: '1.5%' }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Inventory by Category</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={inventory.categoryData || []}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {(inventory.categoryData || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#1f2937' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Inventory Turnover Rate</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={inventory.inventoryTurnover || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                <XAxis dataKey="category" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#1f2937' }} />
                <Bar dataKey="turnover" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>

        {/* Orders Tab */}
        <TabsContent value="orders" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Total Orders</p>
              <h3 className="text-3xl font-bold text-gray-900">{orders.orders?.toLocaleString() || 0}</h3>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Pending</p>
              <h3 className="text-3xl font-bold text-amber-600">
                {(orders.statusDistribution?.find(s => s.name === 'PENDING')?.value || 0)}
              </h3>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Completed</p>
              <h3 className="text-3xl font-bold text-emerald-600">
                {(orders.statusDistribution?.find(s => s.name === 'DELIVERED')?.value || 0)}
              </h3>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Cancelled</p>
              <h3 className="text-3xl font-bold text-red-600">
                {(orders.statusDistribution?.find(s => s.name === 'CANCELLED')?.value || 0)}
              </h3>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Order Trends</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={orders.salesData || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis dataKey="month" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#1f2937' }} />
                  <Line type="monotone" dataKey="orders" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Order Status Distribution</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={orders.statusDistribution || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {(orders.statusDistribution || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.name === 'DELIVERED' ? '#10b981' : entry.name === 'PENDING' ? '#f59e0b' : '#ef4444'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#1f2937' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {(orders.statusDistribution || []).map((status, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${status.name === 'DELIVERED' ? 'bg-emerald-500' : status.name === 'PENDING' ? 'bg-amber-500' : 'bg-red-500'}`} />
                      <span className="text-sm text-gray-700">{status.name}</span>
                    </div>
                    <span className="text-sm font-medium">{status.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Orders by Time of Day</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={orders.hourlyOrders || []}>
                <defs>
                  <linearGradient id="ordersGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                <XAxis dataKey="hour" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#1f2937' }} />
                <Area type="monotone" dataKey="orders" stroke="#3b82f6" strokeWidth={3} fill="url(#ordersGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>

        {/* Returns Tab */}
        <TabsContent value="returns" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Total Returns</p>
              <h3 className="text-3xl font-bold text-gray-900">{returns.returns || 0}</h3>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Pending Returns</p>
              <h3 className="text-3xl font-bold text-amber-600">
                {/* Pending returns not tracked separately in backend yet, using placeholder or 0 */}
                0
              </h3>
            </motion.div>
            <motion.div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <p className="text-sm font-medium text-gray-600 mb-1">Refunded</p>
              <h3 className="text-3xl font-bold text-gray-900">
                 {/* Refunded amount not tracked separately, using placeholder */}
                 $0
              </h3>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Return Reasons</h3>
              <div className="space-y-4">
                {(returns.returnReasons || []).map((item, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-900">{item.reason}</span>
                      <span className="text-sm text-gray-500">{item.count} returns ({item.percentage}%)</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-red-500 to-orange-500 rounded-full" style={{ width: `${item.percentage}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Return Rate by Category</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={returns.returnRateByCategory || []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis type="number" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                  <YAxis type="category" dataKey="category" stroke="#9ca3af" style={{ fontSize: '12px' }} width={100} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#1f2937' }} />
                  <Bar dataKey="rate" fill="#ef4444" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Monthly Return Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={returns.monthlyReturnTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                <XAxis dataKey="month" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '12px', color: '#1f2937' }} />
                <Line type="monotone" dataKey="returns" stroke="#ef4444" strokeWidth={3} dot={{ fill: '#ef4444', r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
