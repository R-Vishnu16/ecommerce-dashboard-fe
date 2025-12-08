import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DataTable from "../components/dashboard/DataTable";
import EmptyState from "../components/dashboard/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import axiosInstance from "../api/axiosInstance";
import {
  Plus,
  Search,
  Filter,
  Package,
  Download,
  Upload,
} from "lucide-react";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axiosInstance.get("/products");

        if (res.data.success) {
          setProducts(res.data.data);
          setFilteredProducts(res.data.data);
        } else {
          setError("Failed to fetch products");
        }
      } catch (err) {
        setError("Unable to connect to backend");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    let updated = [...products];

    updated = updated.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.id.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        categoryFilter === "all" ||
        product.category.toLowerCase() === categoryFilter.toLowerCase();

      const matchesStatus =
        statusFilter === "all" ||
        product.status.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesCategory && matchesStatus;
    });

    setFilteredProducts(updated);
  }, [searchQuery, categoryFilter, statusFilter, products]);

  const productColumns = [
    {
      key: "name",
      label: "Product Name",
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900">
            {row.name}
          </p>
          <p className="text-sm text-gray-500">
            ID: {row.id}
          </p>
        </div>
      ),
    },
    { key: "category", label: "Category" },
    {
      key: "stock",
      label: "Stock",
      render: (row) => (
        <span
          className={`font-medium ${
            row.stock === 0
              ? "text-red-600"
              : row.stock < 10
              ? "text-amber-600"
              : "text-gray-900"
          }`}
        >
          {row.stock} units
        </span>
      ),
    },
    {
      key: "price",
      label: "Price",
      render: (row) => (
        <span className="font-semibold text-gray-900">
          ₹{row.price}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => {
        const statusConfig = {
          ACTIVE:
            "bg-emerald-100 text-emerald-700 border-emerald-200",
          INACTIVE:
            "bg-red-100 text-red-700 border-red-200",
        };

        return (
          <Badge variant="outline" className={statusConfig[row.status]}>
            {row.status}
          </Badge>
        );
      },
    },
  ];

  if (loading)
    return (
      <div className="text-center py-20 text-gray-500">
        Loading products...
      </div>
    );

  if (error)
    return (
      <div className="text-center py-20 text-red-500 font-medium">{error}</div>
    );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Products
          </h1>
          <p className="text-gray-600">
            Manage your product catalog and inventory
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2">
            <Upload className="w-4 h-4" />
            Import
          </Button>
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Export
          </Button>
          <Button className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/25 gap-2">
            <Plus className="w-4 h-4" />
            Add Product
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm"
        >
          <p className="text-sm font-medium text-gray-600 mb-1">
            Total Products
          </p>
          <p className="text-2xl font-bold text-gray-900">
            {products.length}
          </p>
        </motion.div>
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm"
        >
          <p className="text-sm font-medium text-gray-600 mb-1">
            Active
          </p>
          <p className="text-2xl font-bold text-emerald-600">
            {products.filter((p) => p.status === "ACTIVE").length}
          </p>
        </motion.div>
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm"
        >
          <p className="text-sm font-medium text-gray-600 mb-1">
            Low Stock (Below 10)
          </p>
          <p className="text-2xl font-bold text-amber-600">
            {products.filter((p) => p.stock < 10 && p.stock > 0).length}
          </p>
        </motion.div>
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm"
        >
          <p className="text-sm font-medium text-gray-600 mb-1">
            Out of Stock
          </p>
          <p className="text-2xl font-bold text-red-600">
            {products.filter((p) => p.stock === 0).length}
          </p>
        </motion.div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search products by name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-50 border-gray-200"
            />
          </div>

          <div className="flex gap-3">
            {/* Category Filter */}
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[160px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>

                {[...new Set(products.map((p) => p.category))].map(
                  (cat, idx) => (
                    <SelectItem key={idx} value={cat}>
                      {cat}
                    </SelectItem>
                  )
                )}
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="INACTIVE">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Table */}
      {filteredProducts.length > 0 ? (
        <DataTable columns={productColumns} data={filteredProducts} />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
          <EmptyState
            icon={Package}
            title="No products found"
            description="Try adjusting your search or filters."
          />
        </div>
      )}
    </div>
  );
}
