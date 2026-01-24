import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function TwoFASetup() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [step, setStep] = useState(1); // 1: Enter email, 2: Scan QR, 3: Verify code
  const [qrCode, setQrCode] = useState("");
  const [secret, setSecret] = useState("");
  const [manualKey, setManualKey] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGenerateQR = async () => {
    if (!email) {
      toast.error("Please enter your email");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(`${API}/admin/2fa/setup?email=${email}`);
      setSecret(response.data.secret);
      setQrCode(response.data.qr_code);
      setManualKey(response.data.manual_entry_key);
      setStep(2);
      toast.success("QR code generated successfully");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to generate QR code");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      toast.error("Please enter a valid 6-digit code");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(
        `${API}/admin/2fa/enable?email=${email}&secret=${secret}&code=${verificationCode}`
      );
      localStorage.setItem("admin_email", email);
      localStorage.setItem("admin_2fa_enabled", "true");
      toast.success("2FA enabled successfully!");
      navigate("/admin/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to verify code");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#f3f4f6" }}>
      <div className="bg-white border border-gray-400 p-8 rounded-lg shadow-lg max-w-md w-full">
        <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          Setup 2-Factor Authentication
        </h1>

        {/* Step 1: Email */}
        {step === 1 && (
          <div>
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Admin Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full px-4 py-2 border border-gray-400 rounded focus:outline-none focus:border-blue-500"
              />
            </div>
            <button
              onClick={handleGenerateQR}
              disabled={loading}
              className="w-full text-white py-2 font-bold transition-all"
              style={{ backgroundColor: "#17A2B8" }}
              onMouseEnter={(e) => (e.target.style.opacity = "0.8")}
              onMouseLeave={(e) => (e.target.style.opacity = "1")}
            >
              {loading ? "Generating..." : "Next"}
            </button>
          </div>
        )}

        {/* Step 2: Scan QR Code */}
        {step === 2 && (
          <div>
            <p className="text-gray-700 text-sm mb-4">
              Scan this QR code with your authenticator app (Google Authenticator, Authy, Microsoft Authenticator, etc.)
            </p>
            {qrCode && (
              <div className="flex justify-center mb-6">
                <img src={qrCode} alt="QR Code" className="border border-gray-300 p-2" />
              </div>
            )}
            
            <div className="mb-4 p-4 bg-gray-50 border border-gray-300 rounded">
              <p className="text-xs text-gray-600 font-bold mb-2">Or enter this key manually:</p>
              <p className="text-sm font-mono font-bold text-gray-900 break-all">{manualKey}</p>
            </div>

            <p className="text-gray-700 text-sm mb-4">
              After scanning or entering the key, your authenticator will show a 6-digit code.
            </p>

            <button
              onClick={() => setStep(3)}
              className="w-full text-white py-2 font-bold transition-all"
              style={{ backgroundColor: "#17A2B8" }}
              onMouseEnter={(e) => (e.target.style.opacity = "0.8")}
              onMouseLeave={(e) => (e.target.style.opacity = "1")}
            >
              Next - Enter Code
            </button>

            <button
              onClick={() => setStep(1)}
              className="w-full bg-gray-400 text-white py-2 font-bold mt-2 hover:bg-gray-500 transition-colors"
            >
              Back
            </button>
          </div>
        )}

        {/* Step 3: Verify Code */}
        {step === 3 && (
          <div>
            <p className="text-gray-700 text-sm mb-4">
              Enter the 6-digit code from your authenticator app
            </p>
            <div className="mb-4">
              <input
                type="text"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                maxLength="6"
                className="w-full px-4 py-3 text-center text-2xl font-bold border border-gray-400 rounded focus:outline-none focus:border-blue-500 tracking-widest"
              />
            </div>

            <button
              onClick={handleVerifyCode}
              disabled={loading}
              className="w-full text-white py-2 font-bold transition-all"
              style={{ backgroundColor: "#17A2B8" }}
              onMouseEnter={(e) => (e.target.style.opacity = "0.8")}
              onMouseLeave={(e) => (e.target.style.opacity = "1")}
            >
              {loading ? "Verifying..." : "Enable 2FA"}
            </button>

            <button
              onClick={() => setStep(2)}
              className="w-full bg-gray-400 text-white py-2 font-bold mt-2 hover:bg-gray-500 transition-colors"
            >
              Back
            </button>
          </div>
        )}

        <p className="text-xs text-gray-600 text-center mt-6">
          🔒 Your 2FA setup is secure and encrypted
        </p>
      </div>
    </div>
  );
}
