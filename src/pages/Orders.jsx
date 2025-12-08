import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DataTable from '../components/dashboard/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Search, 
  Filter,
  Download,
  Eye,
  Package,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { ordersApi } from '../api/orders';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await ordersApi.getAll();
      if (response.data && response.data.data) {
        setOrders(response.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setLoading(false);
    }
  };

  // Transform and filter data
  const processedOrders = orders.map(order => ({
    id: order.id,
    displayId: `#${order.id.slice(0, 8).toUpperCase()}`,
    customer: order.customer?.name || 'Unknown',
    email: order.customer?.email || 'N/A',
    items: order.orderItems?.length || 0,
    total: `$${order.total.toLocaleString()}`,
    status: order.status.toLowerCase(),
    payment: order.payment.toLowerCase(),
    date: new Date(order.createdAt).toLocaleDateString(),
    originalDate: new Date(order.createdAt) // for sorting if needed
  }));

  const filteredOrders = processedOrders.filter(order => {
    const matchesSearch = 
      order.displayId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const orderColumns = [
    { 
      key: 'displayId', 
      label: 'Order ID',
      render: (row) => (
        <span className="font-semibold text-emerald-600">{row.displayId}</span>
      )
    },
    { 
      key: 'customer', 
      label: 'Customer',
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900">{row.customer}</p>
          <p className="text-sm text-gray-500">{row.email}</p>
        </div>
      )
    },
    { 
      key: 'items', 
      label: 'Items',
      render: (row) => (
        <span className="text-gray-900">{row.items} items</span>
      )
    },
    { 
      key: 'total', 
      label: 'Total',
      render: (row) => (
        <span className="font-semibold text-gray-900">{row.total}</span>
      )
    },
    { 
      key: 'status', 
      label: 'Status',
      render: (row) => {
        const statusConfig = {
          delivered: { 
            color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
            label: 'Delivered'
          },
          shipped: { 
            color: 'bg-blue-100 text-blue-700 border-blue-200',
            label: 'Shipped'
          },
          processing: { 
            color: 'bg-purple-100 text-purple-700 border-purple-200',
            label: 'Processing'
          },
          pending: { 
            color: 'bg-amber-100 text-amber-700 border-amber-200',
            label: 'Pending'
          },
          cancelled: { 
            color: 'bg-red-100 text-red-700 border-red-200',
            label: 'Cancelled'
          },
          returned: {
            color: 'bg-gray-100 text-gray-700 border-gray-200',
            label: 'Returned'
          }
        };
        
        const config = statusConfig[row.status] || statusConfig.pending;
        
        return (
          <Badge variant="outline" className={config.color}>
            {config.label}
          </Badge>
        );
      }
    },
    { 
      key: 'payment', 
      label: 'Payment',
      render: (row) => {
        const paymentConfig = {
          paid: 'bg-emerald-100 text-emerald-700 border-emerald-200',
          unpaid: 'bg-amber-100 text-amber-700 border-amber-200',
          refunded: 'bg-gray-100 text-gray-700 border-gray-200',
        };
        return (
          <Badge variant="outline" className={paymentConfig[row.payment] || paymentConfig.unpaid}>
            {row.payment.charAt(0).toUpperCase() + row.payment.slice(1)}
          </Badge>
        );
      }
    },
    { key: 'date', label: 'Date' },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Eye className="w-4 h-4" />
        </Button>
      )
    }
  ];

  if (loading) {
    return <div className="flex items-center justify-center h-96">Loading orders...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Orders
          </h1>
          <p className="text-gray-600">
            Track and manage all customer orders
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          Export Orders
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-600">Total Orders</p>
            <Package className="w-5 h-5 text-gray-400" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
        </motion.div>
        
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-600">Pending</p>
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-amber-600">
            {orders.filter(o => o.status === 'PENDING').length}
          </p>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-600">Delivered</p>
            <CheckCircle className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold text-emerald-600">
            {orders.filter(o => o.status === 'DELIVERED').length}
          </p>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-600">Cancelled</p>
            <XCircle className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-2xl font-bold text-red-600">
            {orders.filter(o => o.status === 'CANCELLED').length}
          </p>
        </motion.div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search by order ID or customer name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-50 border-gray-200"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Orders</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="shipped">Shipped</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Orders Table */}
      <DataTable columns={orderColumns} data={filteredOrders} />
    </div>
  );
}
