import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function TwoFALogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Get email from location state (passed from AdminLogin)
  const email = location.state?.email;

  if (!email) {
    navigate("/admin/login");
    return null;
  }

  const handleVerify = async (e) => {
    e.preventDefault();

    if (!code || code.length !== 6) {
      toast.error("Please enter a valid 6-digit code");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/admin/2fa/verify`, {
        email,
        code,
      });

      localStorage.setItem("admin_token", response.data.token);
      localStorage.setItem("admin_name", response.data.admin.name);
      localStorage.setItem("admin_email", email);
      localStorage.setItem("admin_2fa_enabled", "true");

      toast.success("2FA verified successfully!");
      navigate("/admin/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Invalid 2FA code");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#f3f4f6" }}>
      <div className="bg-white border border-gray-400 p-8 rounded-lg shadow-lg max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Two-Factor Authentication
          </h1>
          <p className="text-gray-600">
            Enter the 6-digit code from your authenticator app
          </p>
          <p className="text-sm text-gray-500 mt-2">{email}</p>
        </div>

        <form onSubmit={handleVerify}>
          <div className="mb-6">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="000000"
              maxLength="6"
              autoFocus
              className="w-full px-4 py-4 text-center text-3xl font-bold border-2 border-gray-400 rounded focus:outline-none focus:border-blue-500 tracking-widest"
            />
          </div>

          <button
            type="submit"
            disabled={loading || code.length !== 6}
            className="w-full text-white py-3 font-bold transition-all rounded"
            style={{ backgroundColor: "#17A2B8" }}
            onMouseEnter={(e) => {
              if (!loading && code.length === 6) e.target.style.opacity = "0.8";
            }}
            onMouseLeave={(e) => {
              if (!loading && code.length === 6) e.target.style.opacity = "1";
            }}
          >
            {loading ? "Verifying..." : "Verify"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/login")}
            className="w-full bg-gray-400 text-white py-3 font-bold mt-3 hover:bg-gray-500 transition-colors rounded"
          >
            Back to Login
          </button>
        </form>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded">
          <p className="text-sm text-blue-900">
            <span className="font-bold">Don't have access to your code?</span>
            <br />
            Contact your administrator for help
          </p>
        </div>
      </div>
    </div>
  );
}
