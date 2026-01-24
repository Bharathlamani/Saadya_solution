import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogIn, UserPlus, Mail, Lock, User } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminLogin() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("login");
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [registerData, setRegisterData] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API}/admin/login`, loginData);
      
      // Store email always
      localStorage.setItem("admin_email", loginData.email);
      
      // Check if 2FA is enabled for this admin
      if (response.data.admin.two_fa_enabled) {
        // Store 2FA enabled status
        localStorage.setItem("admin_2fa_enabled", "true");
        // Store temporary data for 2FA verification
        toast.success("Password correct! Please verify with 2FA.");
        navigate("/admin/2fa-login", { state: { email: loginData.email } });
      } else {
        // Standard login without 2FA
        localStorage.setItem("admin_2fa_enabled", "false");
        localStorage.setItem("admin_token", response.data.token);
        localStorage.setItem("admin_name", response.data.admin.name);
        toast.success("Login successful!");
        navigate("/admin/dashboard");
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error(error.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API}/admin/register`, registerData);
      localStorage.setItem("admin_email", registerData.email);
      localStorage.setItem("admin_2fa_enabled", "false");
      localStorage.setItem("admin_token", response.data.token);
      localStorage.setItem("admin_name", response.data.admin.name);
      toast.success("Registration successful!");
      navigate("/admin/dashboard");
    } catch (error) {
      console.error("Registration error:", error);
      toast.error(error.response?.data?.detail || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 bg-gray-100 flex items-center justify-center px-4 py-12" data-testid="admin-login-page">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-600 mb-2">Saadya</h1>
          <p className="text-gray-700 font-bold">Admin Dashboard</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 bg-white border border-gray-400 p-1">
          <button
            onClick={() => setActiveTab("login")}
            className={`flex-1 py-3 px-4 font-bold text-sm transition-all flex items-center justify-center gap-2 border ${
              activeTab === "login"
                ? "text-white border-gray-400"
                : "bg-white text-gray-900 border-gray-400 hover:bg-gray-100"
            }`}
            style={activeTab === "login" ? {backgroundColor: '#17A2B8'} : {}}
          >
            <LogIn size={18} />
            Login
          </button>
          <button
            onClick={() => setActiveTab("register")}
            className={`flex-1 py-3 px-4 font-bold text-sm transition-all flex items-center justify-center gap-2 border ${
              activeTab === "register"
                ? "text-white border-gray-400"
                : "bg-white text-gray-900 border-gray-400 hover:bg-gray-100"
            }`}
            style={activeTab === "register" ? {backgroundColor: '#17A2B8'} : {}}
          >
            <UserPlus size={18} />
            Register
          </button>
        </div>

        {/* Login Card */}
        {activeTab === "login" && (
          <div className="bg-white border border-gray-400 p-8" data-testid="login-form-card">
            <h2 className="text-2xl font-bold text-blue-600 mb-6" data-testid="admin-login-title">
              Admin Login
            </h2>

            <form onSubmit={handleLogin} className="space-y-5" data-testid="login-form">
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  <Mail size={16} className="inline mr-2" />
                  Email Address
                </label>
                <input
                  type="email"
                  data-testid="login-input-email"
                  placeholder="admin@example.com"
                  value={loginData.email}
                  onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-400 bg-white text-gray-900"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  <Lock size={16} className="inline mr-2" />
                  Password
                </label>
                <input
                  type="password"
                  data-testid="login-input-password"
                  placeholder="••••••••"
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-400 bg-white text-gray-900"
                  required
                />
              </div>

              <button
                type="submit"
                data-testid="login-submit-button"
                disabled={loading}
                className="w-full py-3 text-white font-bold transition-all duration-200 border-0 cursor-pointer"
                style={{backgroundColor: '#17A2B8'}}
                onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                onMouseLeave={(e) => e.target.style.opacity = '1'}
              >
                {loading ? (
                  <>
                    <span className="inline-block mr-2 animate-spin">⌛ </span>
                    Logging in...
                  </>
                ) : (
                  <>
                    <LogIn size={18} className="inline mr-2" />
                    Login
                  </>
                )}
              </button>
            </form>

            <div className="mt-4 text-center">
              <p className="text-sm text-gray-700">
                Don't have an account?{" "}
                <button
                  onClick={() => setActiveTab("register")}
                  className="text-blue-600 font-bold hover:text-blue-700 transition"
                >
                  Register here
                </button>
              </p>
            </div>
          </div>
        )}

        {/* Register Card */}
        {activeTab === "register" && (
          <div className="bg-white border border-gray-400 p-8" data-testid="register-form-card">
            <h2 className="text-2xl font-bold text-blue-600 mb-6" data-testid="admin-register-title">
              Admin Registration
            </h2>

            <form onSubmit={handleRegister} className="space-y-5" data-testid="register-form">
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  <User size={16} className="inline mr-2" />
                  Full Name
                </label>
                <input
                  type="text"
                  data-testid="register-input-name"
                  placeholder="John Doe"
                  value={registerData.name}
                  onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-400 bg-white text-gray-900"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  <Mail size={16} className="inline mr-2" />
                  Email Address
                </label>
                <input
                  type="email"
                  data-testid="register-input-email"
                  placeholder="admin@example.com"
                  value={registerData.email}
                  onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-400 bg-white text-gray-900"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  <Lock size={16} className="inline mr-2" />
                  Password
                </label>
                <input
                  type="password"
                  data-testid="register-input-password"
                  placeholder="••••••••"
                  value={registerData.password}
                  onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-400 bg-white text-gray-900"
                  required
                />
              </div>

              <button
                type="submit"
                data-testid="register-submit-button"
                disabled={loading}
                className="w-full py-3 text-white font-bold transition-all duration-200 border-0 cursor-pointer"
                style={{backgroundColor: '#17A2B8'}}
                onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                onMouseLeave={(e) => e.target.style.opacity = '1'}
              >
                {loading ? (
                  <>
                    <span className="inline-block mr-2 animate-spin">⌛ </span>
                    Registering...
                  </>
                ) : (
                  <>
                    <UserPlus size={18} className="inline mr-2" />
                    Register
                  </>
                )}
              </button>
            </form>

            <div className="mt-4 text-center">
              <p className="text-sm text-gray-700">
                Already have an account?{" "}
                <button
                  onClick={() => setActiveTab("login")}
                  className="text-blue-600 font-bold hover:text-blue-700 transition"
                >
                  Login here
                </button>
              </p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-gray-600">
          <p>© 2026 Saadya Solution. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
