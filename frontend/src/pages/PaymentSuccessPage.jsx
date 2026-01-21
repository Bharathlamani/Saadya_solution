import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
    <div className="min-h-screen" data-testid="payment-success-page">
      <Navbar />

      <section className="pt-24 pb-20 bg-slate-50">
        <div className="max-w-3xl mx-auto px-6 md:px-12">
          <div className="bg-white p-12 rounded-lg shadow-sm text-center">
            {status === "checking" && (
              <div data-testid="payment-checking">
                <Loader2 className="w-16 h-16 mx-auto mb-6 text-orange-500 animate-spin" />
                <h1 className="text-3xl font-extrabold text-slate-900 mb-4">
                  Verifying Your Payment
                </h1>
                <p className="text-slate-600">
                  Please wait while we confirm your deposit payment...
                </p>
              </div>
            )}

            {status === "success" && (
              <div data-testid="payment-success">
                <div className="w-16 h-16 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
                <h1 className="text-3xl font-extrabold text-slate-900 mb-4">
                  Payment Successful!
                </h1>
                <p className="text-slate-600 mb-6">
                  Thank you for your deposit. We've received your payment and will contact you shortly.
                </p>
                {paymentDetails && (
                  <div className="bg-slate-50 p-6 rounded-lg mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-slate-600">Amount Paid:</span>
                      <span className="font-semibold text-slate-900">
                        £{paymentDetails.amount?.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600">Payment Status:</span>
                      <span className="font-semibold text-green-600 uppercase">
                        {paymentDetails.payment_status}
                      </span>
                    </div>
                  </div>
                )}
                <div className="flex gap-4 justify-center">
                  <Link to="/">
                    <Button className="bg-slate-900 hover:bg-slate-800">
                      Back to Home
                    </Button>
                  </Link>
                  <Link to="/products">
                    <Button variant="outline">
                      Browse Products
                    </Button>
                  </Link>
                </div>
              </div>
            )}

            {status === "error" && (
              <div data-testid="payment-error">
                <h1 className="text-3xl font-extrabold text-slate-900 mb-4">
                  Payment Verification Failed
                </h1>
                <p className="text-slate-600 mb-6">
                  Unable to verify payment. Please contact us.
                </p>
                <Link to="/contact">
                  <Button className="bg-orange-500 hover:bg-orange-600">
                    Contact Support
                  </Button>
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
