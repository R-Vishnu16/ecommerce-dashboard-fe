// src/pages/Login.jsx
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginStart, loginSuccess, loginFailure } from "../redux/authSlice";
import { loginApi } from "../api/auth";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, ShoppingBag, Sparkles } from "lucide-react";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [particles, setParticles] = useState([]);
  const [isHovered, setIsHovered] = useState(false);

  // Generate floating particles for background
  useEffect(() => {
    const particlesArray = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 1,
      speed: Math.random() * 0.5 + 0.2,
    }));
    setParticles(particlesArray);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    dispatch(loginStart());

    try {
      const data = await loginApi(email, password);
      dispatch(loginSuccess(data));
      navigate("/", { replace: true });
    } catch (err) {
      dispatch(loginFailure(err.response?.data?.message || "Login failed"));
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 overflow-hidden relative">
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute rounded-full bg-gradient-to-r from-purple-300/30 to-indigo-300/30"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              animation: `float ${3 + particle.id * 0.2}s ease-in-out infinite alternate`,
            }}
          />
        ))}
      </div>

      {/* Decorative elements */}
      <div 
        className="absolute top-10 left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20"
        style={{ animation: 'blob 7s infinite' }}
      ></div>
      <div 
        className="absolute bottom-10 right-10 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl opacity-20"
        style={{ animation: 'blob 7s infinite', animationDelay: '2s' }}
      ></div>
      <div 
        className="absolute top-1/2 left-1/3 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20"
        style={{ animation: 'blob 7s infinite', animationDelay: '4s' }}
      ></div>

      <div className="relative z-10 w-full h-full flex flex-col md:flex-row items-center justify-center p-4">
        {/* Left side - Branding & Info */}
        <div className="md:w-1/2 mb-8 md:mb-0 md:pr-12 text-center md:text-left flex flex-col justify-center">
          <div className="flex items-center justify-center md:justify-start mb-6">
            <div className="p-3 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl shadow-lg mr-4">
              <ShoppingBag className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Shopizo
            </h1>
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4 leading-tight">
            Welcome to the <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600">Dashboard</span>
          </h2>
          
          <p className="text-lg md:text-xl text-gray-600 mb-6 max-w-lg">
            Manage your e-commerce store with powerful tools and real-time analytics. 
            Everything you need to grow your business.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
            <div className="flex items-center bg-white/50 backdrop-blur-sm p-3 rounded-xl">
              <Sparkles className="h-5 w-5 text-purple-500 mr-3 flex-shrink-0" />
              <span className="text-gray-700 text-sm">Real-time analytics</span>
            </div>
            <div className="flex items-center bg-white/50 backdrop-blur-sm p-3 rounded-xl">
              <Sparkles className="h-5 w-5 text-purple-500 mr-3 flex-shrink-0" />
              <span className="text-gray-700 text-sm">Inventory management</span>
            </div>
            <div className="flex items-center bg-white/50 backdrop-blur-sm p-3 rounded-xl">
              <Sparkles className="h-5 w-5 text-purple-500 mr-3 flex-shrink-0" />
              <span className="text-gray-700 text-sm">Customer insights</span>
            </div>
            <div className="flex items-center bg-white/50 backdrop-blur-sm p-3 rounded-xl">
              <Sparkles className="h-5 w-5 text-purple-500 mr-3 flex-shrink-0" />
              <span className="text-gray-700 text-sm">Order processing</span>
            </div>
          </div>
        </div>

        {/* Right side - Login Form */}
        <div className="md:w-2/5 max-w-md w-full">
          <div className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-2xl p-6 md:p-8 border border-white/50">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl shadow-lg mb-4">
                <Lock className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-gray-800">Admin Login</h3>
              <p className="text-gray-500 text-sm mt-1">Enter your credentials to access the dashboard</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-300 bg-white/80 text-sm"
                />
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-300 bg-white/80 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>

              <div className="flex justify-between items-center">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-gray-600 text-sm">Remember me</span>
                </label>
                <a href="#" className="text-sm font-medium text-purple-600 hover:text-purple-800 transition-colors">
                  Forgot password?
                </a>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
                  <p className="text-red-600 text-sm text-center">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className={`w-full py-3 px-4 rounded-xl font-semibold text-white transition-all duration-300 ${isHovered ? 'scale-[1.01]' : 'scale-100'} shadow-lg ${loading ? 'bg-gray-400' : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700'}`}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3"></div>
                    Logging in...
                  </div>
                ) : (
                  "Login to Dashboard"
                )}
              </button>

              <div className="text-center">
                <p className="text-gray-500 text-xs">
                  Need help? <a href="#" className="text-purple-600 hover:text-purple-800 font-medium">Contact Support</a>
                </p>
              </div>
            </form>

            <p className="mt-6 text-center text-gray-500 text-xs">
              &copy; {new Date().getFullYear()} Shopizo Dashboard. All rights reserved.
            </p>
          </div>
        </div>
      </div>

      {/* Add inline styles for animations */}
      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0) translateX(0);
          }
          50% {
            transform: translateY(-15px) translateX(8px);
          }
        }
        
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(20px, -30px) scale(1.05);
          }
          66% {
            transform: translate(-15px, 15px) scale(0.95);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
};

export default Login;