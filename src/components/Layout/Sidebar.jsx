import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  BarChart3,
  Settings,
  ChevronLeft,
  Store
} from 'lucide-react';
import { motion } from 'framer-motion';

const navItems = [
  { name: 'Dashboard', path: 'Dashboard', icon: LayoutDashboard },
  { name: 'Products', path: 'Products', icon: Package },
  { name: 'Orders', path: 'Orders', icon: ShoppingCart },
  { name: 'Customers', path: 'Customers', icon: Users },
  { name: 'Analytics', path: 'Analytics', icon: BarChart3 },
  { name: 'Settings', path: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, setIsOpen }) {
  const location = useLocation();
  const currentPath = location.pathname.split('/').pop() || 'Dashboard';

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : -280 }}
        className="fixed left-0 top-0 h-screen w-[280px] bg-white border-r border-gray-200 z-50 lg:translate-x-0 transition-transform duration-300"
      >
        <div className="flex flex-col h-full">
          {/* Brand Header */}
          <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200">
            <Link to={createPageUrl('Dashboard')} className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 transition-shadow">
                <Store className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Shopizo
              </span>
            </Link>
            <button
              onClick={() => setIsOpen(false)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 overflow-y-auto">
            <div className="space-y-1">
              {navItems.map((item) => {
                const isActive = currentPath === item.path;
                const Icon = item.icon;
                
                return (
                  <Link
                    key={item.path}
                    to={createPageUrl(item.path)}
                    className="relative group"
                  >
                    <motion.div
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      className={`
                        flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all
                        ${isActive
                          ? 'bg-emerald-50 text-emerald-600 shadow-sm'
                          : 'text-gray-700 hover:bg-gray-50'
                        }
                      `}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-600' : 'text-gray-500'}`} />
                      <span>{item.name}</span>
                      {isActive && (
                        <motion.div
                          layoutId="activeTab"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-emerald-600 rounded-r-full"
                        />
                      )}
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200">
            <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100">
              <p className="text-sm font-semibold text-gray-900 mb-1">
                Need help?
              </p>
              <p className="text-xs text-gray-600 mb-3">
                Check our documentation
              </p>
              <button className="w-full px-3 py-2 text-xs font-medium text-emerald-700 bg-white hover:bg-emerald-50 rounded-lg transition-colors border border-emerald-200">
                View Docs
              </button>
            </div>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
