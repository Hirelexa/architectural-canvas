import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Clock, Landmark, Loader2, Mail, TriangleAlert } from "lucide-react";
import {
  fetchPublicBankPaymentStatus,
  retryPublicBankPayment,
  type PublicBookingResult,
} from "@/lib/api/client";
import { useLanguage } from "@/lib/i18n";

const POLL_MS = 3000;
const POLL_WINDOW_MS = 3 * 60 * 1000;

const COPY = {
  checkingTitle: "Confirming your bank payment…",
  checkingBody: "Please keep this page open while we confirm the payment with your bank.",
  paidTitle: "Payment confirmed",
  paidBody: (ref: string) => `Thank you — your bank payment for booking ${ref} has been received.`,
  emailSent: "A confirmation email with your booking details is on its way.",
  paidNow: "Paid now",
  balance: "Balance to pay",
  pendingTitle: "Pending payment",
  pendingBody: (ref: string) =>
    `Your bank is still processing the payment for booking ${ref}. Your reservation is held as Pending Payment — we will email you as soon as the payment is confirmed.`,
  checkAgain: "Check again",
  failedTitle: "Bank payment not completed",
  failedBody: "The payment was cancelled or declined by your bank. No money has been taken, and your booking is still reserved — you can try the bank payment again.",
  tryAgain: "Try bank payment again",
  redirecting: "Redirecting to your bank…",
  errorTitle: "We couldn't check the payment",
  reference: "Booking reference",
};

function money(n: number, ccy: string) {
  return `${ccy} ${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function bankReturnUrl(): string {
  return window.location.origin + window.location.pathname;
}

export function readBankBookingParam(): string | null {
  const m = window.location.href.match(/[?&]bank_booking=([0-9a-fA-F-]{36})/);
  if (!m) return null;
  const clean = `${window.location.pathname}?bank_booking=${m[1]}`;
  if (window.location.search !== `?bank_booking=${m[1]}`) {
    window.history.replaceState(window.history.state, "", clean);
  }
  return m[1];
}

type Phase = "checking" | "paid" | "pending" | "failed";

export function TourBankPaymentStatus({
  bookingId,
  onPaid,
  onSettled,
}: {
  bookingId: string;
  onPaid?: (resp: PublicBookingResult) => void;
  onSettled?: () => void;
}) {
  const { t } = useLanguage();
  const [phase, setPhase] = useState<Phase>("checking");
  const [booking, setBooking] = useState<PublicBookingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const startedAt = useRef(Date.now());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onPaidRef = useRef(onPaid);
  onPaidRef.current = onPaid;
  const onSettledRef = useRef(onSettled);
  onSettledRef.current = onSettled;

  const consecutiveErrors = useRef(0);

  const poll = useCallback(async () => {
    let hasError = false;
    try {
      const resp = await fetchPublicBankPaymentStatus(bookingId);
      setBooking(resp);
      setError(null);
      consecutiveErrors.current = 0;
      if (resp.payment_status === "paid" || resp.status === "confirmed") {
        setPhase("paid");
        onSettledRef.current?.();
        onPaidRef.current?.(resp);
        return;
      }
      if (resp.payment_status === "failed") {
        setPhase("failed");
        onSettledRef.current?.();
        return;
      }
    } catch (e) {
      hasError = true;
      consecutiveErrors.current += 1;
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
    if (Date.now() - startedAt.current < POLL_WINDOW_MS) {
      const delay = hasError
        ? Math.min(POLL_MS * Math.pow(2, Math.min(consecutiveErrors.current, 3)), 10000)
        : POLL_MS;
      timer.current = setTimeout(poll, delay);
    } else {
      setPhase((p) => (p === "checking" ? "pending" : p));
    }
  }, [bookingId]);

  useEffect(() => {
    startedAt.current = Date.now();
    poll();
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [poll]);

  const checkAgain = () => {
    if (timer.current) clearTimeout(timer.current);
    startedAt.current = Date.now();
    setPhase("checking");
    poll();
  };

  const retry = async () => {
    setRetrying(true);
    setError(null);
    try {
      const { bank_redirect_url, bank_return_reachable } = await retryPublicBankPayment(bookingId, bankReturnUrl());
      if (bank_redirect_url) {
        window.location.href = bank_redirect_url;
        return;
      }
      setRetrying(false);
      checkAgain();
    } catch (e) {
      setRetrying(false);
      setError(e instanceof Error ? e.message : "Could not restart the bank payment.");
    }
  };

  const ref = booking?.reference || bookingId.slice(0, 8).toUpperCase();
  const ccy = booking?.currency || "EUR";
  const paidNow = booking ? booking.due_now ?? (booking.grand_total || 0) - (booking.pending_balance || 0) : 0;

  const shell = "max-w-2xl mx-auto border-2 border-black bg-white p-6 md:p-8 shadow-[5px_5px_0_0_#000] space-y-5 font-mono text-black";
  const btn =
    "bg-[#FF6B5A] text-white border-2 border-black shadow-[4px_4px_0_0_#000] px-6 py-3 text-sm uppercase font-bold tracking-[0.14em] disabled:opacity-50 hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_0_#000] transition-all cursor-pointer";
  const btnGhost =
    "bg-white text-black border-2 border-black px-6 py-3 text-sm uppercase font-bold tracking-[0.14em] hover:bg-gray-100 transition-all cursor-pointer";

  return (
    <div className="w-full py-6 md:py-10 px-1" aria-live="polite">
      <div className={shell}>
        {phase === "checking" && (
          <>
            <div className="flex items-center gap-3 text-lg font-bold uppercase tracking-wider">
              <Loader2 className="w-6 h-6 animate-spin text-[#FF6B5A] shrink-0" aria-hidden />
              <span>{t("booking.bank_status.checking_title", COPY.checkingTitle)}</span>
            </div>
            <p className="text-sm text-gray-700">{t("booking.bank_status.checking_body", COPY.checkingBody)}</p>
          </>
        )}

        {phase === "paid" && booking && (
          <>
            <div className="flex items-center gap-3 text-lg font-bold uppercase tracking-wider text-[#047857]">
              <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden />
              <span>{t("booking.bank_status.paid_title", COPY.paidTitle)}</span>
            </div>
            <p className="text-sm text-gray-800">{COPY.paidBody(ref)}</p>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <div className="p-3 bg-gray-50 border border-black/20">
                <span className="text-[10px] uppercase font-bold tracking-wider text-gray-500 block mb-1">{t("booking.bank_status.paid_now", COPY.paidNow)}</span>
                <span className="font-bold">{money(paidNow, ccy)}</span>
              </div>
              <div className="p-3 bg-gray-50 border border-black/20">
                <span className="text-[10px] uppercase font-bold tracking-wider text-gray-500 block mb-1">{t("booking.bank_status.balance", COPY.balance)}</span>
                <span className="font-bold">{money(booking.pending_balance || 0, ccy)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#185983] bg-[#E6F4FF] border border-[#185983]/30 p-3">
              <Mail className="w-4 h-4 shrink-0" aria-hidden />
              <span>{t("booking.bank_status.email_sent", COPY.emailSent)}</span>
            </div>
          </>
        )}

        {phase === "pending" && (
          <>
            <div className="flex items-center gap-3 text-lg font-bold uppercase tracking-wider text-[#b45309]">
              <Clock className="w-6 h-6 shrink-0" aria-hidden />
              <span>{t("booking.bank_status.pending_title", COPY.pendingTitle)}</span>
            </div>
            <p className="text-sm text-gray-800">{COPY.pendingBody(ref)}</p>
            <button type="button" className={btnGhost} onClick={checkAgain}>
              {t("booking.bank_status.check_again", COPY.checkAgain)}
            </button>
          </>
        )}

        {phase === "failed" && (
          <>
            <div className="flex items-center gap-3 text-lg font-bold uppercase tracking-wider text-[#FF6B5A]">
              <AlertCircle className="w-6 h-6 shrink-0" aria-hidden />
              <span>{t("booking.bank_status.failed_title", COPY.failedTitle)}</span>
            </div>
            <p className="text-sm text-gray-800">{t("booking.bank_status.failed_body", COPY.failedBody)}</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" className={btn} onClick={retry} disabled={retrying}>
                <span className="inline-flex items-center gap-2">
                  <Landmark className="w-4 h-4" aria-hidden />
                  {retrying ? t("booking.bank_status.redirecting", COPY.redirecting) : t("booking.bank_status.try_again", COPY.tryAgain)}
                </span>
              </button>
            </div>
          </>
        )}

        {error && phase !== "paid" && (
          <p role="alert" className="flex items-start gap-1.5 text-xs text-[#FF6B5A] font-bold">
            <TriangleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </div>
    </div>
  );
}
