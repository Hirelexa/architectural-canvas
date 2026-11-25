import { useState, useEffect } from "react";
import { buildHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle } from "@/components/site/ui";
import {
  fetchPublicPaymentLink,
  createPaymentLinkPaypalOrder,
  capturePaymentLinkPaypalOrder,
  fetchPaymentMethods,
  type PaymentLinkPublicData,
} from "@/lib/api/client";
import { PayPalScriptProvider, PayPalButtons, FUNDING } from "@paypal/react-paypal-js";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldCheck,
  CreditCard,
  ExternalLink,
  RefreshCw,
  Lock,
  ArrowLeft,
} from "lucide-react";

const PAYPAL_CLIENT_ID = (import.meta.env.VITE_PAYPAL_CLIENT_ID as string) || "test";

export const Route = createFileRoute("/pay/$token")({
  head: ({ params }) =>
    buildHead({
      title: "Secure Payment — Artchitectours",
      rawTitle: true,
      path: `/pay/${params.token}`,
      noindex: true,
    }),
  component: PaymentLinkCheckoutPage,
});

function PaymentLinkCheckoutPage() {
  const { token } = Route.useParams();
  const [linkData, setLinkData] = useState<PaymentLinkPublicData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<"card" | "paypal">("card");
  const [processing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  // Both options on this page (card and PayPal) are processed by PayPal, so the
  // admin's PayPal switch governs them. Unknown (settings unreachable) = shown;
  // the server still refuses a switched-off method.
  const [paypalEnabled, setPaypalEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    fetchPaymentMethods().then((pm) => setPaypalEnabled(pm ? pm.paypal_enabled : true));
  }, []);

  const isPlaceholder = !token || token === "{token}" || token === ":token" || token.trim() === "";

  const loadLink = async () => {
    if (isPlaceholder) {
      setLoading(false);
      setError(
        "No valid payment link token was provided in the URL. Please make sure you used the complete link received from your Artchitectours travel consultant.",
      );
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const data = await fetchPublicPaymentLink(token);
      setLinkData(data);
    } catch (err: unknown) {
      console.error("Error loading payment link:", err);
      const msg = err instanceof Error ? err.message : "Payment link not found or invalid";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadLink();
  }, [token]);

  const handlePaypalCreateOrder = async () => {
    setPaymentError(null);
    setProcessing(true);
    try {
      const res = await createPaymentLinkPaypalOrder(token);
      return res.order_id;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to initiate payment";
      setPaymentError(msg);
      setProcessing(false);
      throw err;
    }
  };

  const handlePaypalApprove = async (orderId: string) => {
    setProcessing(true);
    setPaymentError(null);
    try {
      const res = await capturePaymentLinkPaypalOrder(token, orderId);
      if (res.status === "paid") {
        setLinkData((prev) =>
          prev
            ? {
                ...prev,
                status: "paid",
                paid_at: new Date().toISOString(),
                provider_ref: res.provider_ref || orderId,
              }
            : null,
        );
      }
    } catch (err: unknown) {
      console.error("Capture failed:", err);
      const msg =
        err instanceof Error ? err.message : "Payment confirmation failed. Please contact support.";
      setPaymentError(msg);
    } finally {
      setProcessing(false);
    }
  };

  const formatDateTime = (dateStr?: string | null) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return String(dateStr);
    }
  };

  return (
    <Layout
      breadcrumbs={[{ label: "Home", to: "/" }, { label: "Secure Payment" }]}
      backFallback="/"
    >
      <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
        {loading ? (
          <div className="bg-white border-2 border-ink rounded-xl p-12 text-center shadow-md">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-coral mb-4" />
            <h2 className="text-base font-mono font-bold uppercase tracking-wider text-ink">
              Loading Payment Details...
            </h2>
            <p className="text-xs text-graphite mt-2">
              Please wait while we verify your personalized payment link.
            </p>
          </div>
        ) : error || !linkData ? (
          <div className="bg-white border-2 border-ink rounded-xl p-8 sm:p-10 text-center shadow-md">
            <div className="w-14 h-14 bg-rose-50 border-2 border-rose-300 rounded-full flex items-center justify-center mx-auto mb-4 text-rose-600">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-mono font-bold uppercase tracking-wider text-ink">
              Payment Link Not Found
            </h2>
            <p className="text-sm text-graphite mt-3 max-w-md mx-auto leading-relaxed">
              {error && error !== "Not Found"
                ? error
                : "This personalized payment link is invalid, expired, or may have already been settled. Please verify the URL or contact your Artchitectours travel consultant for assistance."}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={loadLink}
                className="inline-flex items-center gap-2 px-4 py-2.5 border-2 border-ink bg-paper text-ink font-mono text-xs uppercase tracking-wider rounded-lg hover:bg-neutral-100 transition-colors font-bold"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Try Again
              </button>
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-ink text-white font-mono text-xs uppercase tracking-wider rounded-lg hover:bg-coral transition-colors font-bold"
              >
                <ArrowLeft className="w-4 h-4" /> Return to Homepage
              </Link>
            </div>
          </div>
        ) : linkData.status === "paid" ? (
          /* ========================================================== */
          /* PAID STATE                                                 */
          /* ========================================================== */
          <div className="bg-white border-2 border-ink rounded-xl p-8 sm:p-10 shadow-lg">
            <div className="w-16 h-16 bg-emerald-50 border-2 border-emerald-400 rounded-full flex items-center justify-center mx-auto mb-5 text-emerald-600">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="text-center">
              <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full text-xs font-mono font-bold uppercase tracking-wider mb-2">
                Payment Completed
              </span>
              <h2 className="text-2xl font-mono font-black text-ink uppercase tracking-tight">
                Thank You, {linkData.client_name}!
              </h2>
              <p className="text-xs text-graphite mt-1">
                Your payment has been successfully processed and verified.
              </p>
            </div>

            {/* Receipt Summary Card */}
            <div className="mt-8 border-2 border-ink/20 bg-paper rounded-lg p-5 divide-y divide-ink/10 text-xs">
              <div className="pb-3 flex justify-between items-center">
                <span className="text-graphite uppercase font-mono tracking-wider">
                  Amount Paid
                </span>
                <span className="font-mono font-black text-base text-ink">
                  {linkData.currency} {Number(linkData.amount).toFixed(2)}
                </span>
              </div>

              {linkData.tour_reference && (
                <div className="py-3 flex justify-between items-center">
                  <span className="text-graphite uppercase font-mono tracking-wider">
                    Tour / Reference
                  </span>
                  <span className="font-semibold text-ink text-right max-w-xs">
                    {linkData.tour_reference}
                  </span>
                </div>
              )}

              {linkData.description && (
                <div className="py-3 flex justify-between items-start">
                  <span className="text-graphite uppercase font-mono tracking-wider">
                    Description
                  </span>
                  <span className="text-ink text-right max-w-xs">{linkData.description}</span>
                </div>
              )}

              {linkData.provider_ref && (
                <div className="py-3 flex justify-between items-center">
                  <span className="text-graphite uppercase font-mono tracking-wider">
                    Transaction Ref
                  </span>
                  <span className="font-mono text-ink font-semibold">{linkData.provider_ref}</span>
                </div>
              )}

              <div className="pt-3 flex justify-between items-center">
                <span className="text-graphite uppercase font-mono tracking-wider">
                  Date & Time
                </span>
                <span className="text-ink">{formatDateTime(linkData.paid_at)}</span>
              </div>
            </div>

            <div className="mt-6 p-3 bg-emerald-50/60 border border-emerald-200 rounded-lg text-center text-xs text-emerald-800">
              <Lock className="w-3.5 h-3.5 inline mr-1 text-emerald-600" />
              This single-use payment link is now closed. No further charges can be made on this
              link.
            </div>

            <div className="mt-8 text-center">
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-6 py-3 bg-ink text-white font-mono text-xs uppercase tracking-wider rounded-lg hover:bg-coral transition-colors font-bold"
              >
                <ArrowLeft className="w-4 h-4" /> Return to Artchitectours
              </Link>
            </div>
          </div>
        ) : linkData.status === "expired" ? (
          /* ========================================================== */
          /* EXPIRED STATE                                              */
          /* ========================================================== */
          <div className="bg-white border-2 border-ink rounded-xl p-8 sm:p-10 text-center shadow-md">
            <div className="w-16 h-16 bg-amber-50 border-2 border-amber-300 rounded-full flex items-center justify-center mx-auto mb-5 text-amber-600">
              <Clock className="w-8 h-8" />
            </div>
            <span className="inline-block px-3 py-1 bg-amber-100 text-amber-800 border border-amber-300 rounded-full text-xs font-mono font-bold uppercase tracking-wider mb-2">
              Link Expired
            </span>
            <h2 className="text-2xl font-mono font-black text-ink uppercase tracking-tight">
              Payment Link Has Expired
            </h2>
            <p className="text-xs text-graphite mt-2 max-w-md mx-auto">
              This personalized payment link expired on{" "}
              <span className="font-semibold text-ink">{formatDateTime(linkData.expires_at)}</span>.
              For security, expired links cannot accept payments.
            </p>

            <div className="mt-6 border-2 border-ink/20 bg-paper rounded-lg p-4 text-xs max-w-sm mx-auto">
              <div className="flex justify-between py-1">
                <span className="text-graphite">Client:</span>
                <span className="font-semibold text-ink">{linkData.client_name}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-graphite">Amount:</span>
                <span className="font-mono font-bold text-ink">
                  {linkData.currency} {Number(linkData.amount).toFixed(2)}
                </span>
              </div>
              {linkData.tour_reference && (
                <div className="flex justify-between py-1">
                  <span className="text-graphite">Reference:</span>
                  <span className="text-ink">{linkData.tour_reference}</span>
                </div>
              )}
            </div>

            <p className="text-xs text-graphite mt-6">
              Need a new payment link or have questions regarding your booking?
            </p>
            <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-coral text-white font-mono text-xs uppercase tracking-wider rounded-lg hover:brightness-110 font-bold transition-all"
              >
                Contact Support
              </Link>
              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border-2 border-ink text-ink font-mono text-xs uppercase tracking-wider rounded-lg hover:bg-ink hover:text-white transition-all font-bold"
              >
                Homepage
              </Link>
            </div>
          </div>
        ) : (
          /* ========================================================== */
          /* PENDING / ACTIVE PAYMENT FORM                              */
          /* ========================================================== */
          <div className="bg-white border-2 border-ink rounded-xl overflow-hidden shadow-xl">
            {/* Top Bar with Security Badge */}
            <div className="bg-ink text-white px-6 py-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-coral block font-bold">
                  Artchitectours
                </span>
                <h1 className="text-base font-mono font-bold uppercase tracking-wider">
                  Personalized Payment
                </h1>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-white/80 font-mono bg-white/10 px-3 py-1 rounded-full">
                <Lock className="w-3.5 h-3.5 text-coral" />
                <span>SSL Secured</span>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {/* Payment Details Card */}
              <div className="border-2 border-ink bg-paper rounded-xl p-5 space-y-3">
                <div className="flex justify-between items-start border-b border-ink/10 pb-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-graphite block">
                      Client
                    </span>
                    <h3 className="text-sm font-bold text-ink">{linkData.client_name}</h3>
                    <p className="text-xs text-graphite">{linkData.client_email}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-graphite block">
                      Total Due
                    </span>
                    <div className="text-2xl font-mono font-black text-ink">
                      {linkData.currency} {Number(linkData.amount).toFixed(2)}
                    </div>
                  </div>
                </div>

                {linkData.tour_reference && (
                  <div className="text-xs">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-graphite block">
                      Tour / Booking Reference
                    </span>
                    <span className="font-semibold text-ink">{linkData.tour_reference}</span>
                  </div>
                )}

                {linkData.description && (
                  <div className="text-xs">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-graphite block">
                      Notes
                    </span>
                    <p className="text-graphite">{linkData.description}</p>
                  </div>
                )}

                <div className="pt-2 flex items-center justify-between text-[11px] text-graphite border-t border-ink/10">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-amber-600" />
                    Expires: {formatDateTime(linkData.expires_at)}
                  </span>
                  <span className="font-mono text-[10px] uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Active Link
                  </span>
                </div>
              </div>

              {/* Payment Error Alert */}
              {paymentError && (
                <div className="p-4 bg-rose-50 border-2 border-rose-300 rounded-lg text-xs text-rose-800 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Payment could not be processed:</span>{" "}
                    {paymentError}
                  </div>
                </div>
              )}

              {paypalEnabled === false ? (
                <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded-lg text-xs text-amber-900 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    Online payment is not available right now. Please contact your Artchitectours
                    travel consultant to complete this payment.
                  </div>
                </div>
              ) : (
              <>
              {/* Payment Method Selector */}
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-2">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={`p-3 rounded-lg border-2 text-left transition-all ${
                      paymentMethod === "card"
                        ? "border-coral bg-coral/5 shadow-sm ring-1 ring-coral"
                        : "border-ink/30 bg-white hover:border-ink/60"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <CreditCard
                        className={`w-4 h-4 ${paymentMethod === "card" ? "text-coral" : "text-ink"}`}
                      />
                      <span className="font-mono font-bold text-xs uppercase text-ink">
                        Credit / Debit Card
                      </span>
                    </div>
                    <span className="text-[10px] text-graphite block">Visa, Mastercard, Amex</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("paypal")}
                    className={`p-3 rounded-lg border-2 text-left transition-all ${
                      paymentMethod === "paypal"
                        ? "border-coral bg-coral/5 shadow-sm ring-1 ring-coral"
                        : "border-ink/30 bg-white hover:border-ink/60"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-black text-xs text-blue-700">P</span>
                      <span className="font-mono font-bold text-xs uppercase text-ink">PayPal</span>
                    </div>
                    <span className="text-[10px] text-graphite block">
                      PayPal Balance or Wallet
                    </span>
                  </button>
                </div>
              </div>

              {/* Gateway Payment Integration */}
              <div className="pt-2">
                <div className="p-4 border-2 border-dashed border-ink/20 rounded-xl bg-gray-50/50">
                  <PayPalScriptProvider
                    options={{
                      clientId: PAYPAL_CLIENT_ID,
                      currency: linkData.currency.toUpperCase(),
                      intent: "capture",
                    }}
                  >
                    <div className="min-h-[90px] flex items-center justify-center">
                      <PayPalButtons
                        fundingSource={paymentMethod === "card" ? FUNDING.CARD : FUNDING.PAYPAL}
                        style={{
                          layout: "vertical",
                          shape: "rect",
                          color: paymentMethod === "card" ? "black" : "gold",
                          height: 48,
                        }}
                        disabled={processing}
                        forceReRender={[linkData.amount, linkData.currency, paymentMethod]}
                        createOrder={handlePaypalCreateOrder}
                        onApprove={async (data) => handlePaypalApprove(data.orderID)}
                        onCancel={() => setProcessing(false)}
                        onError={(err) => {
                          console.error("PayPal widget error:", err);
                          setPaymentError(
                            "The payment gateway reported an error. Please try another card or payment method.",
                          );
                          setProcessing(false);
                        }}
                      />
                    </div>
                  </PayPalScriptProvider>
                </div>
              </div>
              </>
              )}

              {/* Security Footer Note */}
              <div className="pt-2 flex items-center justify-center gap-2 text-[11px] text-graphite text-center">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Payments are encrypted with 256-bit SSL and processed via certified PCI-DSS
                  payment gateways. Card credentials are never stored.
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
