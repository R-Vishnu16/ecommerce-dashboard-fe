import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DataTable from '../components/dashboard/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Filter,
  Download,
  UserPlus,
  Users,
  TrendingUp,
  DollarSign
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { customersApi } from '../api/customers';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('all');

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await customersApi.getAll();
      if (response.data && response.data.data) {
        setCustomers(response.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch customers:", error);
    } finally {
      setLoading(false);
    }
  };

  // Transform and filter data
  const processedCustomers = customers.map(customer => ({
    id: customer.id,
    name: customer.name,
    email: customer.email,
    orders: customer._count?.orders || 0,
    totalSpent: `$${customer.totalSpent.toLocaleString()}`,
    status: customer.status.toLowerCase(),
    joined: new Date(customer.createdAt).toLocaleDateString(),
    segment: customer.segment
  }));

  const filteredCustomers = processedCustomers.filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         customer.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSegment = segmentFilter === 'all' || customer.segment === segmentFilter;
    return matchesSearch && matchesSegment;
  });

  const customerColumns = [
    { 
      key: 'name', 
      label: 'Customer',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-semibold shadow-lg">
            {row.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          <div>
            <p className="font-medium text-gray-900">{row.name}</p>
            <p className="text-sm text-gray-500">{row.email}</p>
          </div>
        </div>
      )
    },
    { 
      key: 'orders', 
      label: 'Orders',
      render: (row) => (
        <span className="font-medium text-gray-900">{row.orders} orders</span>
      )
    },
    { 
      key: 'totalSpent', 
      label: 'Total Spent',
      render: (row) => (
        <span className="font-semibold text-emerald-600">{row.totalSpent}</span>
      )
    },
    { 
      key: 'segment', 
      label: 'Segment',
      render: (row) => {
        const segmentConfig = {
          VIP: 'bg-purple-100 text-purple-700 border-purple-200',
          REGULAR: 'bg-blue-100 text-blue-700 border-blue-200',
          NEW: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        };
        // Handle case sensitivity or default
        const config = segmentConfig[row.segment] || segmentConfig.REGULAR;
        return (
          <Badge variant="outline" className={config}>
            {row.segment}
          </Badge>
        );
      }
    },
    { 
      key: 'status', 
      label: 'Status',
      render: (row) => {
        const statusConfig = {
          active: 'bg-emerald-100 text-emerald-700 border-emerald-200',
          inactive: 'bg-gray-100 text-gray-700 border-gray-200',
        };
        return (
          <Badge variant="outline" className={statusConfig[row.status] || statusConfig.inactive}>
            {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
          </Badge>
        );
      }
    },
    { key: 'joined', label: 'Joined' },
  ];

  if (loading) {
    return <div className="flex items-center justify-center h-96">Loading customers...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Customers
          </h1>
          <p className="text-gray-600">
            View and manage your customer base
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Export
          </Button>
          <Button className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/25 gap-2">
            <UserPlus className="w-4 h-4" />
            Add Customer
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-600">Total Customers</p>
            <Users className="w-5 h-5 text-gray-400" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{customers.length}</p>
          <p className="text-xs text-emerald-600 mt-2">+12% this month</p>
        </motion.div>
        
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-600">Active</p>
            <TrendingUp className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold text-emerald-600">
            {customers.filter(c => c.status === 'ACTIVE').length}
          </p>
          <p className="text-xs text-gray-500 mt-2">Last 30 days</p>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-600">VIP Customers</p>
            <Badge className="bg-purple-100 text-purple-700">
              VIP
            </Badge>
          </div>
          <p className="text-2xl font-bold text-purple-600">
            {customers.filter(c => c.segment === 'VIP').length}
          </p>
          <p className="text-xs text-gray-500 mt-2">High value</p>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-600">Avg. Spend</p>
            <DollarSign className="w-5 h-5 text-gray-400" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            ${customers.length > 0 
                ? (customers.reduce((acc, curr) => acc + curr.totalSpent, 0) / customers.length).toLocaleString(undefined, {maximumFractionDigits: 0}) 
                : 0}
          </p>
          <p className="text-xs text-gray-500 mt-2">Per customer</p>
        </motion.div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search customers by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-50 border-gray-200"
            />
          </div>
          <Select value={segmentFilter} onValueChange={setSegmentFilter}>
            <SelectTrigger className="w-[180px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by segment" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Segments</SelectItem>
              <SelectItem value="VIP">VIP</SelectItem>
              <SelectItem value="REGULAR">Regular</SelectItem>
              <SelectItem value="NEW">New</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Customers Table */}
      <DataTable columns={customerColumns} data={filteredCustomers} />
    </div>
  );
}
