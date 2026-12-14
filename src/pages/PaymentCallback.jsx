import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { verifyPayment } from "../services/paymentService";

const PaymentCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const verificationStarted = useRef(false);

  useEffect(() => {
    const confirmPayment = async () => {
      if (verificationStarted.current) return;

      verificationStarted.current = true;

      const reference =
        searchParams.get("reference") || searchParams.get("trxref");

      if (!reference) {
        setMessage("Payment reference was not found.");
        setLoading(false);
        return;
      }

      try {
        const response = await verifyPayment(reference);

        if (!response.success) {
          throw new Error(response.message || "Payment verification failed.");
        }

        setSuccess(true);
        setMessage(response.message || "Payment verified successfully.");
      } catch (error) {
        setSuccess(false);
        setMessage(
          error.message ||
            "Payment verification failed. Please contact support.",
        );
      } finally {
        setLoading(false);
      }
    };

    confirmPayment();
  }, [searchParams]);

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        {loading ? (
          <>
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />

            <h2 className="text-xl font-semibold text-gray-900">
              Verifying Payment
            </h2>

            <p className="mt-2 text-sm text-gray-600">
              Please wait while we confirm your payment.
            </p>
          </>
        ) : (
          <>
            <div
              className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
                success
                  ? "bg-green-100 text-green-600"
                  : "bg-red-100 text-red-600"
              }`}
            >
              <span className="text-2xl">{success ? "✓" : "!"}</span>
            </div>

            <h2 className="text-xl font-semibold text-gray-900">
              {success ? "Payment Successful" : "Payment Not Confirmed"}
            </h2>

            <p className="mt-2 text-sm text-gray-600">{message}</p>

            <button
              type="button"
              onClick={() => navigate("/community")}
              className="mt-6 rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white hover:bg-blue-700"
            >
              Return to Community
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentCallback;
