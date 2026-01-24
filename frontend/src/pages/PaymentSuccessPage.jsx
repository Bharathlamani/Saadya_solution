import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import Footer from "@/components/Footer";
import { CheckCircle, Loader2 } from "lucide-react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [status, setStatus] = useState("checking");
  const [paymentDetails, setPaymentDetails] = useState(null);

  useEffect(() => {
    if (sessionId) {
      pollPaymentStatus();
    }
  }, [sessionId]);

  const pollPaymentStatus = async (attempts = 0) => {
    const maxAttempts = 5;
    const pollInterval = 2000;

    if (attempts >= maxAttempts) {
      setStatus("timeout");
      return;
    }

    try {
      const response = await axios.get(`${API}/payment/status/${sessionId}`);
      setPaymentDetails(response.data);

      if (response.data.payment_status === "paid") {
        setStatus("success");
      } else if (response.data.status === "expired") {
        setStatus("expired");
      } else {
        setTimeout(() => pollPaymentStatus(attempts + 1), pollInterval);
      }
    } catch (error) {
      console.error("Error checking payment status:", error);
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen pt-32 bg-gray-100" data-testid="payment-success-page">
      <section className="pt-24 pb-20 bg-white border-b border-gray-300">
        <div className="max-w-3xl mx-auto px-6 md:px-12">
          <div className="bg-gray-50 p-12 border border-gray-300 text-center">
            {status === "checking" && (
              <div data-testid="payment-checking">
                <Loader2 className="w-16 h-16 mx-auto mb-6 text-blue-600 animate-spin" />
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  Verifying Your Payment
                </h1>
                <p className="text-gray-700">
                  Please wait while we confirm your deposit payment...
                </p>
              </div>
            )}

            {status === "success" && (
              <div data-testid="payment-success">
                <div className="w-16 h-16 mx-auto mb-6 bg-gray-100 border border-gray-300 flex items-center justify-center">
                  <CheckCircle className="w-10 h-10 text-blue-600" />
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  Payment Successful!
                </h1>
                <p className="text-gray-700 mb-6">
                  Thank you for your deposit. We've received your payment and will contact you shortly.
                </p>
                {paymentDetails && (
                  <div className="bg-white p-6 border border-gray-300 mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-700 font-bold">Amount Paid:</span>
                      <span className="font-bold text-gray-900">
                        £{paymentDetails.amount?.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 font-bold">Payment Status:</span>
                      <span className="font-bold text-blue-600 uppercase">
                        {paymentDetails.payment_status}
                      </span>
                    </div>
                  </div>
                )}
                <div className="flex gap-4 justify-center flex-wrap">
                  <Link to="/">
                    <button className="text-white px-6 py-3 font-bold border-0 cursor-pointer transition-all" style={{backgroundColor: '#17A2B8'}} onMouseEnter={(e) => e.target.style.opacity = '0.8'} onMouseLeave={(e) => e.target.style.opacity = '1'}>
                      Back to Home
                    </button>
                  </Link>
                  <Link to="/products">
                    <button className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 font-bold border-0 cursor-pointer transition-colors">
                      Browse Products
                    </button>
                  </Link>
                </div>
              </div>
            )}

            {status === "error" && (
              <div data-testid="payment-error">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  Payment Verification Failed
                </h1>
                <p className="text-gray-700 mb-6">
                  Unable to verify payment. Please contact us.
                </p>
                <Link to="/contact">
                  <button className="text-white px-6 py-3 font-bold border-0 cursor-pointer transition-all" style={{backgroundColor: '#17A2B8'}} onMouseEnter={(e) => e.target.style.opacity = '0.8'} onMouseLeave={(e) => e.target.style.opacity = '1'}>
                    Contact Support
                  </button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
