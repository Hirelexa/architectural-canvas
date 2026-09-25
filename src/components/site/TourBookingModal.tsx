import { useState, useEffect, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import { PayPalScriptProvider, PayPalButtons, FUNDING } from "@paypal/react-paypal-js";
import { createTripInquiry, createPublicBooking, confirmPaypalOrder } from "@/lib/api/client";
import { useLanguage, type Language } from "@/lib/i18n";
import { MapPin, Building2, ChevronLeft, Check } from "lucide-react";

const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID as string;

const LANGUAGES: { code: Language; label: string }[] = [
  { code: "ENG", label: "English" },
  { code: "ESP", label: "Spanish" },
  { code: "FRA", label: "French" },
  { code: "PORT", label: "Portuguese" },
  { code: "CAT", label: "Catalan" },
];

export interface TourBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  tour: {
    id?: string | number;
    title: string;
    city: string;
    heroImage: string;
    slug?: string;
    is_bookable?: boolean;
    country?: string;
    vat_rate?: number;
    pricing_matrix?: Record<string, Record<string, number>>;
    operating_days?: string[];
    departures?: Array<{ date: string; capacity?: number; booked?: number }>;
  };
}

// Booking language code sent to the backend (shown in the admin Payments page).
const SITE_LANGUAGE_CODES: Record<Language, string> = { ENG: "en", ESP: "es", FRA: "fr", PORT: "pt", CAT: "ca" };

type Step = 1 | 2 | 3 | 4;
// "card" pays by credit/debit card without a PayPal account, via PayPal's card
// funding source (PayPalButtons fundingSource={FUNDING.CARD}) — still processed
// entirely through PayPal, not Stripe.
type PaymentMethod = "bank" | "paypal" | "card";
type SubStep3 = "method" | "bank_info" | "paypal_pay";

const GLOBAL_PRICING_MATRIX: Record<string, { vat_rate: number; tiers: Record<string, { "4h": number; "8h": number }> }> = {
  spain: {
    vat_rate: 21,
    tiers: {
      "1-4": { "4h": 350, "8h": 700 },
      "5-9": { "4h": 400, "8h": 800 },
      "10-19": { "4h": 520, "8h": 1040 },
      "20-29": { "4h": 650, "8h": 1300 },
      "30-40": { "4h": 800, "8h": 1600 },
    },
  },
  france: {
    vat_rate: 0,
    tiers: {
      "1-4": { "4h": 430, "8h": 860 },
      "5-9": { "4h": 550, "8h": 1100 },
      "10-19": { "4h": 730, "8h": 1460 },
      "20-29": { "4h": 950, "8h": 1900 },
      "30-40": { "4h": 1300, "8h": 2600 },
    },
  },
  italy: {
    vat_rate: 0,
    tiers: {
      "1-4": { "4h": 480, "8h": 960 },
      "5-9": { "4h": 600, "8h": 1200 },
      "10-19": { "4h": 800, "8h": 1600 },
      "20-29": { "4h": 1000, "8h": 2000 },
      "30-40": { "4h": 1500, "8h": 3000 },
    },
  },
  finland: {
    vat_rate: 0,
    tiers: {
      "1-4": { "4h": 550, "8h": 1100 },
      "5-9": { "4h": 700, "8h": 1400 },
      "10-19": { "4h": 950, "8h": 1900 },
      "20-29": { "4h": 1200, "8h": 2400 },
      "30-40": { "4h": 1700, "8h": 3400 },
    },
  },
  portugal: {
    vat_rate: 0,
    tiers: {
      "1-4": { "4h": 390, "8h": 780 },
      "5-9": { "4h": 430, "8h": 860 },
      "10-19": { "4h": 500, "8h": 1000 },
      "20-29": { "4h": 600, "8h": 1200 },
      "30-40": { "4h": 750, "8h": 1500 },
    },
  },
  usa: {
    vat_rate: 0,
    tiers: {
      "1-4": { "4h": 560, "8h": 1120 },
      "5-9": { "4h": 680, "8h": 1360 },
      "10-19": { "4h": 925, "8h": 1850 },
      "20-29": { "4h": 1360, "8h": 2720 },
      "30-40": { "4h": 1845, "8h": 3690 },
    },
  },
  singapore: {
    vat_rate: 0,
    tiers: {
      "1-4": { "4h": 450, "8h": 900 },
      "5-9": { "4h": 650, "8h": 1300 },
      "10-19": { "4h": 800, "8h": 1600 },
      "20-29": { "4h": 900, "8h": 1800 },
      "30-40": { "4h": 1000, "8h": 2000 },
    },
  },
  japan: {
    vat_rate: 0,
    tiers: {
      "1-4": { "4h": 400, "8h": 800 },
      "5-9": { "4h": 470, "8h": 940 },
      "10-19": { "4h": 700, "8h": 1400 },
      "20-29": { "4h": 850, "8h": 1700 },
      "30-40": { "4h": 1000, "8h": 2000 },
    },
  },
  morocco: {
    vat_rate: 0,
    tiers: {
      "1-4": { "4h": 280, "8h": 560 },
      "5-9": { "4h": 320, "8h": 640 },
      "10-19": { "4h": 360, "8h": 720 },
      "20-29": { "4h": 420, "8h": 840 },
      "30-40": { "4h": 560, "8h": 1120 },
    },
  },
  brasil: {
    vat_rate: 0,
    tiers: {
      "1-4": { "4h": 300, "8h": 600 },
      "5-9": { "4h": 350, "8h": 700 },
      "10-19": { "4h": 400, "8h": 800 },
      "20-29": { "4h": 550, "8h": 1100 },
      "30-40": { "4h": 700, "8h": 1400 },
    },
  },
};

function getPaxTier(pax: number): string {
  if (pax <= 4) return "1-4";
  if (pax <= 9) return "5-9";
  if (pax <= 19) return "10-19";
  if (pax <= 29) return "20-29";
  return "30-40";
}

export function TourBookingModal({ isOpen, onClose, tour }: TourBookingModalProps) {
  const navigate = useNavigate();
  const isLocked = tour.is_bookable === false;
  const { language, setLanguage } = useLanguage();
  const [isLangOpen, setIsLangOpen] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<Step>(1);
  const [subStep3, setSubStep3] = useState<SubStep3>("method");

  // Step 1 State
  const [selectedDate, setSelectedDate] = useState<number | null>(null); // null until user selects a date
  const [currentMonth, setCurrentMonth] = useState<number>(8); // September (0-indexed: 8)
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [hoveredDate, setHoveredDate] = useState<number | null>(null);
  const [numPeople, setNumPeople] = useState<number>(2);
  const [selectedPackage, setSelectedPackage] = useState<"4h" | "8h">("4h");

  // Step 2 State (Customer Details)
  const [fullName, setFullName] = useState("");
  const [countryCode, setCountryCode] = useState("+1");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [comments, setComments] = useState("");

  // Step 3 State (Payment & Billing Details)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [billingAddress, setBillingAddress] = useState("");
  const [vatNumber, setVatNumber] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [paypalError, setPaypalError] = useState<string | null>(null);
  const pendingPaypalContextRef = useRef<ReturnType<typeof buildBookingContext> | null>(null);

  // Step 4 Confirmation State
  const [bookingId, setBookingId] = useState("G000025");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!mounted || !isOpen) return null;

  // Lookup Official Matrix Pricing & VAT
  const cityNorm = (tour.city || "").toLowerCase();
  const countryNorm = (tour.country || "").toLowerCase();
  let countryData = GLOBAL_PRICING_MATRIX.spain;
  for (const [k, v] of Object.entries(GLOBAL_PRICING_MATRIX)) {
    if (countryNorm.includes(k) || (k === "spain" && (cityNorm.includes("barcelona") || cityNorm.includes("madrid") || cityNorm.includes("seville") || cityNorm.includes("valencia") || cityNorm.includes("bilbao")))) {
      countryData = v;
      break;
    }
  }

  const tierKey = getPaxTier(numPeople);
  const tierPricing = (tour.pricing_matrix && tour.pricing_matrix[tierKey]) || countryData.tiers[tierKey] || countryData.tiers["1-4"];
  const basePrice = selectedPackage === "4h" ? tierPricing["4h"] : tierPricing["8h"];

  // Audio system addon for group size >= 20 pax
  const audioAddon = numPeople >= 20 ? numPeople * 6 : 0;
  const subtotal = basePrice + audioAddon;

  // Tax calculation
  const vatRate = tour.vat_rate !== undefined ? tour.vat_rate : countryData.vat_rate;
  const vatAmount = (subtotal * vatRate) / 100;
  const processingFee = paymentMethod === "card" ? subtotal * 0.022 : 0;
  const totalPrice = subtotal + vatAmount + processingFee;

  // Check date availability based on admin scheduled departures and operating days
  const isDateAvailable = (dayNum: number) => {
    const monthStr = String(currentMonth + 1).padStart(2, "0");
    const dayStr = String(dayNum).padStart(2, "0");
    const dateFormatted = `${currentYear}-${monthStr}-${dayStr}`;

    // 1. If specific departure dates were configured by admin in Manage Tour > Schedule
    if (tour.departures && tour.departures.length > 0) {
      return tour.departures.some((d) => d.date === dateFormatted);
    }

    // 2. Check operating days of week configured by admin in Manage Tour > Schedule
    const dateObj = new Date(currentYear, currentMonth, dayNum);
    const dayKeys = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
    const dayKey = dayKeys[dateObj.getDay()];

    if (Array.isArray(tour.operating_days) && tour.operating_days.length > 0) {
      return tour.operating_days.includes(dayKey);
    }

    return false;
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const formattedSelectedDate = selectedDate
    ? `${monthNames[currentMonth]} ${selectedDate}${
        selectedDate === 1 || selectedDate === 21 || selectedDate === 31
          ? "st"
          : selectedDate === 2 || selectedDate === 22
          ? "nd"
          : selectedDate === 3 || selectedDate === 23
          ? "rd"
          : "th"
      } ${currentYear}`
    : "";

  const formattedTourTitle = (tour.title || "").toLowerCase().startsWith((tour.city || "").toLowerCase())
    ? tour.title
    : `${tour.city} - ${tour.title}`;

  const selectedDateFormatted = selectedDate
    ? `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(selectedDate).padStart(2, "0")}`
    : null;

  const selectedDeparture = selectedDateFormatted && tour.departures
    ? tour.departures.find((d) => {
        if (!d.date) return false;
        if (d.date === selectedDateFormatted) return true;
        const parts = d.date.split("/");
        if (parts.length === 3) {
          const m = parts[0].padStart(2, "0");
          const day = parts[1].padStart(2, "0");
          const y = parts[2];
          return `${y}-${m}-${day}` === selectedDateFormatted;
        }
        return false;
      })
    : null;

  const dateMaxCapacity = selectedDeparture?.capacity ?? 40;
  const dateBookedSlots = selectedDeparture?.booked ?? 0;
  const dateAvailableSlots = Math.max(0, dateMaxCapacity - dateBookedSlots);

  const isExceedingCapacity = numPeople > dateAvailableSlots || numPeople > 40;

  const handleStep1Submit = () => {
    if (!selectedDate) return;
    if (isExceedingCapacity) {
      onClose();
      navigate({
        to: "/contact",
        search: {
          tour: tour.title,
          city: tour.city,
          groupSize: String(numPeople),
          message: `Hello, I would like to request a custom quote for the tour "${tour.title}" in ${tour.city} on ${formattedSelectedDate} for ${numPeople} travelers. (Scheduled date slot capacity is ${dateAvailableSlots} pax).`,
        },
      });
      return;
    }
    setStep(2);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email) return;
    setStep(3);
    setSubStep3("method");
  };

  const handleProceedToPaymentMethod = () => {
    if (paymentMethod === "bank") {
      setSubStep3("bank_info");
    } else {
      // Both "paypal" and "card" render the same PayPalButtons widget — "card"
      // just requests the FUNDING.CARD button so guests can pay by credit/debit
      // card without a PayPal account, still processed entirely through PayPal.
      setSubStep3("paypal_pay");
    }
  };

  const handleLockedInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email) return;

    setIsSubmitting(true);
    const newInquiryId = `INQ${String(Math.floor(100000 + Math.random() * 900000))}`;
    setBookingId(newInquiryId);

    const fullMessage = [
      `--- TOUR ENQUIRY (LOCKED TOUR) ---`,
      `Inquiry Ref: ${newInquiryId}`,
      `Tour ID: ${tour.id || ""}`,
      `Tour Title: ${formattedTourTitle}`,
      `Destination: ${tour.city}`,
      `Full Name: ${fullName}`,
      `Email: ${email}`,
      `Phone: ${countryCode} ${phone}`.trim(),
      `Estimated Group Size: ${numPeople}`,
      `Customer Notes: ${comments || "N/A"}`,
      `----------------------------------`
    ].join("\n");

    const payload = {
      firstName: fullName.split(" ")[0] || fullName,
      lastName: fullName.split(" ").slice(1).join(" ") || "",
      email: email,
      phone: `${countryCode} ${phone}`.trim(),
      destination: tour.city,
      groupSize: numPeople,
      inquiryType: "Locked Tour Quote Request",
      message: fullMessage,
      language: "English",
      subscribeNewsletter: false,
    };

    try {
      await createTripInquiry(payload);
    } catch {
      /* fallback */
    } finally {
      setIsSubmitting(false);
      setStep(4);
    }
  };

  function buildBookingContext(method: PaymentMethod) {
    const newBookingId = `G${String(Math.floor(100000 + Math.random() * 900000))}`;

    const inquiryDetails = [
      `--- TOUR BOOKING DETAILS ---`,
      `Booking ID: ${newBookingId}`,
      `Tour ID: ${tour.id || ""}`,
      `Tour: ${formattedTourTitle}`,
      `Date: ${formattedSelectedDate}`,
      `Duration Package: ${selectedPackage === "4h" ? "4 Hours" : "8 Hours"}`,
      `People: ${numPeople}`,
      `Payment Method: ${method === "bank" ? "Bank Transfer" : method === "card" ? "Credit/Debit Card (via PayPal, +2.2% fee)" : "PayPal"}`,
      `Subtotal: €${basePrice}`,
      ...(method === "card" ? [`Processing Fee: €${processingFee.toFixed(2)}`] : []),
      `Total Amount Paid/Due: €${totalPrice.toFixed(2)}`,
      `Billing Address: ${billingAddress || "N/A"}`,
      `VAT Number: ${vatNumber || "N/A"}`,
      `Passport Number: ${passportNumber || "N/A"}`,
      `----------------------------`
    ].join("\n");

    const fullMessage = comments
      ? `${inquiryDetails}\n\nCustomer Comments:\n${comments}`
      : inquiryDetails;

    const monthStr = String(currentMonth + 1).padStart(2, "0");
    const dayStr = String(selectedDate).padStart(2, "0");
    const departureDateIso = `${currentYear}-${monthStr}-${dayStr}`;

    const newBookingObj = {
      id: newBookingId,
      tourId: tour.id ? String(tour.id) : "",
      tourTitle: tour.title,
      tourCity: tour.city,
      date: formattedSelectedDate,
      package: `${selectedPackage === "4h" ? "4h" : "8h"} Tour`,
      packageType: selectedPackage,
      numPeople: numPeople,
      fullName: fullName,
      email: email,
      phone: `${countryCode} ${phone}`.trim(),
      comments: comments,
      paymentMethod: method,
      subtotal: basePrice,
      fee: processingFee,
      totalPrice: totalPrice,
      depositPaid: method === "bank" ? 0 : totalPrice,
      balanceDue: method === "bank" ? totalPrice : 0,
      status: method === "bank" ? "pending" : "confirmed",
      billingAddress: billingAddress,
      vatNumber: vatNumber,
      passportNumber: passportNumber,
      createdAt: new Date().toISOString(),
    };

    const inquiryPayload = {
      firstName: fullName.split(" ")[0] || fullName,
      lastName: fullName.split(" ").slice(1).join(" ") || "",
      email: email,
      phone: `${countryCode} ${phone}`.trim(),
      destination: tour.city,
      groupSize: numPeople,
      inquiryType: `Tour Booking (${selectedPackage.toUpperCase()})`,
      message: fullMessage,
      language: "English",
      subscribeNewsletter: false,
    };

    const bookingPayload = {
      tripSlug: String(tour.slug || tour.id || ""),
      name: fullName,
      email: email,
      phone: `${countryCode} ${phone}`.trim(),
      travelers: numPeople,
      // Backend only distinguishes "bank" vs "paypal" — the "card" funding
      // source is a frontend PayPalButtons rendering choice, still captured
      // through the same PayPal order/capture flow.
      paymentMethod: method === "bank" ? "bank" : "paypal",
      // Lets the backend price the tour from the same matrix used above
      // (tour length + card fee) — it charges its own total, not ours.
      tourDuration: selectedPackage,
      fundingSource: method === "card" ? "card" : undefined,
      departureDate: departureDateIso,
      tourId: tour.id ? String(tour.id) : undefined,
      language: SITE_LANGUAGE_CODES[language],
    };

    return { newBookingObj, inquiryPayload, bookingPayload, departureDateIso };
  }

  function finalizeLocally(newBookingObj: ReturnType<typeof buildBookingContext>["newBookingObj"], departureDateIso: string) {
    setBookingId(newBookingObj.id);
    try {
      const existingStr = localStorage.getItem("artch_tour_bookings");
      const existing = existingStr ? JSON.parse(existingStr) : [];
      localStorage.setItem("artch_tour_bookings", JSON.stringify([newBookingObj, ...existing]));
      window.dispatchEvent(new Event("storage"));
    } catch {
      /* ignore storage errors */
    }
    if (tour.departures) {
      const match = tour.departures.find(d => d.date === departureDateIso);
      if (match) {
        match.booked = (match.booked || 0) + numPeople;
      }
    }
    setStep(4);
  }

  const handleFinalizeBooking = async () => {
    setIsSubmitting(true);
    const { newBookingObj, inquiryPayload, bookingPayload, departureDateIso } = buildBookingContext("bank");
    try {
      await Promise.allSettled([
        createTripInquiry(inquiryPayload),
        createPublicBooking(bookingPayload),
      ]);
    } finally {
      finalizeLocally(newBookingObj, departureDateIso);
      setIsSubmitting(false);
    }
  };

  const handlePaypalCreateOrder = async (): Promise<string> => {
    setIsSubmitting(true);
    setPaypalError(null);
    const ctx = buildBookingContext(paymentMethod === "card" ? "card" : "paypal");
    pendingPaypalContextRef.current = ctx;
    // Fire-and-forget CRM inquiry — must not block PayPal order creation.
    createTripInquiry(ctx.inquiryPayload).catch(() => {});
    try {
      const booking = await createPublicBooking(ctx.bookingPayload);
      if (!booking.paypalOrderId) {
        throw new Error("PayPal payment is currently unavailable. Please try bank transfer.");
      }
      return booking.paypalOrderId;
    } catch (err) {
      setIsSubmitting(false);
      setPaypalError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      throw err;
    }
  };

  const handlePaypalApprove = async (orderId: string) => {
    try {
      await confirmPaypalOrder(orderId);
      const ctx = pendingPaypalContextRef.current;
      if (ctx) {
        finalizeLocally(ctx.newBookingObj, ctx.departureDateIso);
      } else {
        setStep(4);
      }
    } catch (err) {
      setPaypalError(err instanceof Error ? err.message : "Payment confirmation failed.");
    } finally {
      setIsSubmitting(false);
      pendingPaypalContextRef.current = null;
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        background: "rgba(0, 0, 0, 0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        fontFamily: 'monospace, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New"',
        color: "#111827",
        boxSizing: "border-box"
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          position: "relative",
          width: "920px",
          maxWidth: "96vw",
          maxHeight: "92vh",
          background: "#F4F4F4",
          border: "2px solid #000",
          borderRadius: "16px",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.35)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxSizing: "border-box"
        }}
      >
        {/* Top Header */}
        <div style={{ padding: "20px 28px 16px 28px", borderBottom: "1px solid #E5E7EB", background: "#F4F4F4", flexShrink: 0 }}>
          <div style={{ position: "relative", width: "100%", textAlign: "center" }}>
            {/* Increased font size for BOOK YOUR ARCHITECTURE TOUR */}
            <h2 style={{ margin: 0, fontSize: "1.85rem", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.15em", color: "#000" }}>
              BOOK YOUR ARCHITECTURE TOUR
            </h2>

            {/* Step indicator */}
            <div style={{ marginTop: "6px", fontSize: "0.85rem", fontWeight: 600, letterSpacing: "0.03em", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
              <span style={{ color: step === 1 ? "#FF6B5A" : "#6B7280", fontWeight: step === 1 ? 800 : 500 }}>
                Select tour & date
              </span>
              <span style={{ color: "#9CA3AF" }}>→</span>
              <span style={{ color: step === 2 ? "#FF6B5A" : "#6B7280", fontWeight: step === 2 ? 800 : 500 }}>
                Enter your details
              </span>
              <span style={{ color: "#9CA3AF" }}>→</span>
              <span style={{ color: step >= 3 ? "#FF6B5A" : "#6B7280", fontWeight: step >= 3 ? 800 : 500 }}>
                Review & confirm
              </span>
            </div>

            {/* Language selector & Close button */}
            <div style={{ position: "absolute", right: 0, top: 0, display: "flex", alignItems: "center", gap: "14px" }}>
              <div ref={langDropdownRef} style={{ position: "relative" }}>
                <button
                  type="button"
                  onClick={() => setIsLangOpen(!isLangOpen)}
                  style={{
                    background: "none",
                    border: "none",
                    fontSize: "0.75rem",
                    fontWeight: 800,
                    textTransform: "uppercase",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "3px",
                    color: "#000",
                    fontFamily: "inherit",
                    padding: "2px 4px",
                  }}
                >
                  🌐 {language} ▾
                </button>
                {isLangOpen && (
                  <div
                    style={{
                      position: "absolute",
                      right: 0,
                      top: "100%",
                      marginTop: "6px",
                      width: "120px",
                      background: "#ffffff",
                      border: "1.5px solid #000",
                      borderRadius: "6px",
                      boxShadow: "0 6px 18px rgba(0,0,0,0.18)",
                      zIndex: 100,
                      overflow: "hidden",
                    }}
                  >
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          setLanguage(lang.code);
                          setIsLangOpen(false);
                        }}
                        style={{
                          width: "100%",
                          textAlign: "left",
                          padding: "8px 12px",
                          fontSize: "0.75rem",
                          fontWeight: 800,
                          background: language === lang.code ? "#FF6B5A" : "#ffffff",
                          color: language === lang.code ? "#ffffff" : "#000000",
                          border: "none",
                          cursor: "pointer",
                          fontFamily: "inherit",
                        }}
                      >
                        {lang.label} ({lang.code})
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={onClose}
                style={{ background: "none", border: "none", fontSize: "1.25rem", fontWeight: 700, color: "#4B5563", cursor: "pointer", padding: 0 }}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Step 3 & 4 Breadcrumb banner */}
          {step >= 3 && (
            <div style={{ marginTop: "12px", paddingTop: "8px", borderTop: "1px solid #E5E7EB", fontSize: "0.92rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", textAlign: "center", color: "#000" }}>
              {tour.city} · {tour.title} · {selectedPackage.toUpperCase()} TOUR · {numPeople} PEOPLE · {selectedDate}TH {monthNames[currentMonth].toUpperCase()} {currentYear}
            </div>
          )}
        </div>

        {/* Scrollable Modal Content Body */}
        <div style={{ padding: "22px 28px", overflowY: "auto", flex: 1, boxSizing: "border-box" }}>
          {/* STEP 1: SELECT TOUR & DATE OR LOCKED ENQUIRY */}
          {step === 1 && (
            isLocked ? (
              <form onSubmit={handleLockedInquirySubmit}>
                <button
                  type="button"
                  onClick={onClose}
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "none", border: "none", fontSize: "1.05rem", fontWeight: 800, color: "#000", cursor: "pointer", marginBottom: "16px", padding: 0, fontFamily: "inherit" }}
                >
                  ← <span style={{ fontWeight: 800 }}>Back to tour page</span>
                </button>

                <div style={{ background: "#FEF2F2", border: "1.5px solid #F87171", borderRadius: "10px", padding: "16px", marginBottom: "20px" }}>
                  <div style={{ fontWeight: 900, fontSize: "1rem", color: "#991B1B", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "4px" }}>
                    🔒 TOUR AVAILABLE UPON REQUEST
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#7F1D1D", lineHeight: "1.4" }}>
                    Direct online booking is locked for this tour as guide availability must be confirmed. Please submit your enquiry below and our local architect coordinator in <strong>{tour.city}</strong> will send a custom proposal & quotation within 24–48 hours.
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                      <MapPin style={{ width: 18, height: 18, color: "#000" }} />
                      <span style={{ fontWeight: 800, fontSize: "0.88rem" }}>{tour.city} — {formattedTourTitle}</span>
                    </div>
                    <div style={{ width: "100%", height: "200px", borderRadius: "8px", border: "1.5px solid #000", overflow: "hidden", marginBottom: "14px" }}>
                      <img src={tour.heroImage} alt={tour.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>Full Name *</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. John Doe"
                        style={{ width: "100%", padding: "8px 12px", border: "1.5px solid #000", borderRadius: "6px", fontFamily: "inherit", fontWeight: 600, fontSize: "0.88rem" }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>Email Address *</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. john@example.com"
                        style={{ width: "100%", padding: "8px 12px", border: "1.5px solid #000", borderRadius: "6px", fontFamily: "inherit", fontWeight: 600, fontSize: "0.88rem" }}
                      />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>Phone</label>
                        <input
                          type="text"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+1 555-0199"
                          style={{ width: "100%", padding: "8px 12px", border: "1.5px solid #000", borderRadius: "6px", fontFamily: "inherit", fontWeight: 600, fontSize: "0.88rem" }}
                        />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>Estimated Pax</label>
                        <select
                          value={numPeople}
                          onChange={(e) => setNumPeople(Number(e.target.value))}
                          style={{ width: "100%", padding: "8px 12px", border: "1.5px solid #000", borderRadius: "6px", fontFamily: "inherit", fontWeight: 800, fontSize: "0.88rem" }}
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20, 30].map(n => <option key={n} value={n}>{n} People</option>)}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>Notes / Special Requests</label>
                      <textarea
                        rows={3}
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        placeholder="Specify preferred dates, language preferences, or specific architectural interests..."
                        style={{ width: "100%", padding: "8px 12px", border: "1.5px solid #000", borderRadius: "6px", fontFamily: "inherit", fontWeight: 500, fontSize: "0.82rem", resize: "none" }}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      style={{ width: "100%", marginTop: "8px", background: "#FF6B5A", color: "#fff", border: "1.5px solid #FF6B5A", padding: "12px", borderRadius: "8px", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.08em", fontSize: "0.95rem", cursor: "pointer" }}
                    >
                      {isSubmitting ? "Submitting Enquiry..." : "SEND ENQUIRY BY EMAIL ✉️"}
                    </button>
                  </div>
                </div>
              </form>
            ) : (
            <div>
              {/* Back button with arrow and bold text */}
              <button
                onClick={onClose}
                style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "none", border: "none", fontSize: "1.05rem", fontWeight: 800, color: "#000", cursor: "pointer", marginBottom: "16px", padding: 0, fontFamily: "inherit" }}
              >
                ← <span style={{ fontWeight: 800 }}>Back to tour selection</span>
              </button>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "28px", alignItems: "start" }}>
                {/* Left Column: Destination, Tour, Image, Date Specs & Package Cards */}
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "0.88rem" }}>
                    <MapPin style={{ width: 18, height: 18, color: "#000", flexShrink: 0, marginTop: 2 }} />
                    <div style={{ fontSize: "0.88rem" }}>
                      <span style={{ textTransform: "uppercase", fontWeight: 800, color: "#000" }}>DESTINATION:</span>{" "}
                      <span style={{ fontWeight: 400, color: "#000" }}>{tour.city}</span>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "0.88rem" }}>
                    <Building2 style={{ width: 18, height: 18, color: "#000", flexShrink: 0, marginTop: 2 }} />
                    <div style={{ fontSize: "0.88rem" }}>
                      <span style={{ textTransform: "uppercase", fontWeight: 800, color: "#000" }}>TOUR:</span>{" "}
                      <span style={{ fontWeight: 400, color: "#000", lineHeight: 1.3 }}>{formattedTourTitle}</span>
                    </div>
                  </div>

                  {/* Rectangular Tour Image */}
                  <div style={{ width: "100%", height: "170px", borderRadius: "8px", border: "1.5px solid #000", overflow: "hidden", background: "#E5E7EB" }}>
                    <img
                      src={tour.heroImage}
                      alt={tour.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </div>

                  {/* Show Date, Availability, Number of people & Package cards ONLY after user selects an available date */}
                  {selectedDate !== null && (
                    <>
                      {/* Date, Availability & People selector in same size and font */}
                      <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.88rem", color: "#000" }}>
                        <div>
                          <span style={{ fontWeight: 800 }}>Date:</span> <span style={{ fontWeight: 400, color: "#374151" }}>{formattedSelectedDate}</span>
                        </div>
                        <div>
                          <span style={{ fontWeight: 800 }}>Availability:</span>{" "}
                          {isExceedingCapacity ? (
                            <span style={{ color: "#DC2626", fontWeight: 700 }}>
                              {dateAvailableSlots > 0
                                ? `Exceeds capacity (${dateAvailableSlots} slots available on this date)`
                                : "Fully Booked"}
                            </span>
                          ) : (
                            <span style={{ color: "#059669", fontWeight: 700 }}>
                              In stock ({dateAvailableSlots} slots available)
                            </span>
                          )}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "2px" }}>
                          <span style={{ fontWeight: 800 }}>Number of people</span>
                          <input
                            type="number"
                            min={1}
                            value={numPeople}
                            onChange={(e) => {
                              const val = parseInt(e.target.value, 10);
                              if (!isNaN(val)) {
                                setNumPeople(Math.max(1, val));
                              } else {
                                setNumPeople(1);
                              }
                            }}
                            style={{ width: "70px", padding: "3px 8px", borderRadius: "4px", border: "1.5px solid #000", background: "#fff", fontFamily: "inherit", fontWeight: 800, fontSize: "0.88rem", outline: "none", textAlign: "center" }}
                          />
                          {isExceedingCapacity ? (
                            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#DC2626" }}>
                              (Exceeds {dateAvailableSlots} slots — Enquiry required)
                            </span>
                          ) : numPeople > 40 ? (
                            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#FF6B5A" }}>(Large Group)</span>
                          ) : null}
                        </div>
                      </div>

                      {/* Package Cards with bold content */}
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginTop: "4px" }}>
                        {/* 4h Package Card */}
                        <div
                          onClick={() => setSelectedPackage("4h")}
                          style={{
                            border: "2px solid #000",
                            padding: "12px 14px",
                            borderRadius: "10px",
                            cursor: "pointer",
                            background: selectedPackage === "4h" ? "#ffffff" : "#F3F4F6",
                            transition: "all 0.15s ease",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between"
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ fontWeight: 800, fontSize: "0.95rem", color: "#000" }}>4h Tour</span>
                            {/* Radio indicator */}
                            <div style={{ width: 18, height: 18, borderRadius: "50%", border: "2px solid #000", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff" }}>
                              {selectedPackage === "4h" && <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#000" }} />}
                            </div>
                          </div>
                          <div style={{ marginTop: "12px", fontSize: "0.88rem", fontWeight: 800, color: "#000" }}>{tierPricing["4h"]} €</div>
                          <div style={{ fontSize: "0.78rem", fontWeight: 800, color: "#000" }}>({numPeople > 40 ? `${numPeople} pax` : `${tierKey} pax`})</div>
                        </div>

                        {/* 8h Package Card */}
                        <div
                          onClick={() => setSelectedPackage("8h")}
                          style={{
                            border: "2px solid #000",
                            padding: "12px 14px",
                            borderRadius: "10px",
                            cursor: "pointer",
                            background: selectedPackage === "8h" ? "#ffffff" : "#F3F4F6",
                            transition: "all 0.15s ease",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between"
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ fontWeight: 800, fontSize: "0.95rem", color: "#000" }}>8h Tour</span>
                            {/* Radio indicator */}
                            <div style={{ width: 18, height: 18, borderRadius: "50%", border: "2px solid #000", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff" }}>
                              {selectedPackage === "8h" && <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#000" }} />}
                            </div>
                          </div>
                          <div style={{ marginTop: "12px", fontSize: "0.88rem", fontWeight: 800, color: "#000" }}>{tierPricing["8h"]} €</div>
                          <div style={{ fontSize: "0.78rem", fontWeight: 800, color: "#000" }}>({numPeople > 40 ? `${numPeople} pax` : `${tierKey} pax`})</div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Right Column: Thicker Bordered Rectangular Calendar Grid & Updated Button */}
                <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
                  <div>
                    {/* Month Navigation */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "20px", marginBottom: "12px" }}>
                      <button
                        onClick={() => setCurrentMonth((prev) => (prev === 0 ? 11 : prev - 1))}
                        style={{ background: "none", border: "none", fontSize: "1.1rem", fontWeight: 800, cursor: "pointer", padding: "2px 6px" }}
                      >
                        ←
                      </button>
                      <span style={{ fontSize: "1.2rem", fontWeight: 800, letterSpacing: "0.04em", color: "#000" }}>
                        {monthNames[currentMonth]} {currentYear}
                      </span>
                      <button
                        onClick={() => setCurrentMonth((prev) => (prev === 11 ? 0 : prev + 1))}
                        style={{ background: "none", border: "none", fontSize: "1.1rem", fontWeight: 800, cursor: "pointer", padding: "2px 6px" }}
                      >
                        →
                      </button>
                    </div>

                    {/* Rectangular Calendar Table Grid with Thicker Outer and Inner Borders */}
                    <div style={{ border: "2px solid #000", borderRadius: "0px", overflow: "hidden", background: "#fff" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", borderBottom: "2px solid #000", textAlign: "center", fontSize: "0.68rem", fontWeight: 800, background: "#fff", padding: "8px 0", color: "#000" }}>
                        <div>Monday</div>
                        <div>Tuesday</div>
                        <div>Wednesday</div>
                        <div>Thursday</div>
                        <div>Friday</div>
                        <div>Saturday</div>
                        <div>Sunday</div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", textAlign: "center" }}>
                        {/* Sept 1 2026 starts on Tuesday (offset 1) */}
                        <div style={{ aspectRatio: "1.1", borderRight: "1.5px solid #000", borderBottom: "1.5px solid #000", background: "#ffffff" }} />

                        {Array.from({ length: 30 }, (_, i) => i + 1).map((dayNum) => {
                          const isAvailable = isDateAvailable(dayNum);
                          const isSelected = selectedDate === dayNum;

                          return (
                            <div
                              key={dayNum}
                              onMouseEnter={() => setHoveredDate(dayNum)}
                              onMouseLeave={() => setHoveredDate(null)}
                              onClick={() => {
                                if (isAvailable) {
                                  setSelectedDate(dayNum);
                                }
                              }}
                              style={{
                                position: "relative",
                                aspectRatio: "1.1",
                                borderRight: "1.5px solid #000",
                                borderBottom: "1.5px solid #000",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "0.88rem",
                                fontWeight: isSelected ? 900 : 800,
                                background: isAvailable ? "#FF6B5A" : "#ffffff",
                                color: isAvailable ? "#ffffff" : "#000000",
                                cursor: isAvailable ? "pointer" : "not-allowed",
                                transition: "all 0.15s ease"
                              }}
                            >
                              {dayNum}

                              {/* Hover Tooltip for unavailable dates */}
                              {!isAvailable && hoveredDate === dayNum && (
                                <div style={{
                                  position: "absolute",
                                  zIndex: 50,
                                  bottom: "100%",
                                  left: "50%",
                                  transform: "translateX(-50%)",
                                  marginBottom: "8px",
                                  width: "190px",
                                  padding: "8px 10px",
                                  background: "#383838",
                                  color: "#ffffff",
                                  fontSize: "0.7rem",
                                  borderRadius: "6px",
                                  boxShadow: "0 10px 25px rgba(0,0,0,0.25)",
                                  pointerEvents: "none",
                                  textAlign: "left",
                                  lineHeight: 1.3
                                }}>
                                  <div style={{ fontWeight: 700, borderBottom: "1px solid #6B7280", paddingBottom: "3px", marginBottom: "3px" }}>
                                    {monthNames[currentMonth]} {dayNum}th {currentYear}:
                                  </div>
                                  <div>No tours available.</div>
                                  <div>Contact us for more info.</div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <p style={{ textAlign: "center", fontSize: "0.75rem", fontWeight: 700, color: "#4B5563", marginTop: "12px" }}>
                      Select a date to browse availability
                    </p>
                  </div>

                  {/* BOOK THIS TOUR Button revealed ONLY when a date is selected */}
                  {selectedDate !== null && (
                    <div style={{ marginTop: "20px", textAlign: "right" }}>
                      <button
                        onClick={handleStep1Submit}
                        style={{
                          background: "#FF6B5A",
                          color: "#000",
                          fontFamily: "inherit",
                          fontWeight: 900,
                          fontSize: "1.08rem",
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                          padding: "14px 42px",
                          borderRadius: "10px",
                          border: "1px solid #FF6B5A",
                          cursor: "pointer",
                          boxShadow: "0 4px 10px rgba(255,107,90,0.25)",
                          transition: "all 0.15s ease"
                        }}
                      >
                        {isExceedingCapacity ? "SEND ENQUIRY BY EMAIL ✉️" : "BOOK THIS TOUR"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* STEP 2: ENTER YOUR DETAILS */}
          {step === 2 && (
            <div>
              <button
                onClick={() => setStep(1)}
                style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "none", border: "none", fontSize: "1.05rem", fontWeight: 800, color: "#000", cursor: "pointer", marginBottom: "18px", padding: 0, fontFamily: "inherit" }}
              >
                ← <span style={{ fontWeight: 800 }}>Back to date selection</span>
              </button>

              <div style={{ display: "grid", gridTemplateColumns: "5fr 7fr", gap: "28px", alignItems: "start" }}>
                {/* Left Side: Summary Card */}
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "0.88rem" }}>
                    <MapPin style={{ width: 18, height: 18, color: "#000", flexShrink: 0, marginTop: 2 }} />
                    <div style={{ fontSize: "0.88rem" }}>
                      <span style={{ textTransform: "uppercase", fontWeight: 800, color: "#000" }}>DESTINATION:</span>{" "}
                      <span style={{ fontWeight: 400, color: "#000" }}>{tour.city}</span>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "0.88rem" }}>
                    <Building2 style={{ width: 18, height: 18, color: "#000", flexShrink: 0, marginTop: 2 }} />
                    <div style={{ fontSize: "0.88rem" }}>
                      <span style={{ textTransform: "uppercase", fontWeight: 800, color: "#000" }}>TOUR:</span>{" "}
                      <span style={{ fontWeight: 400, color: "#000", lineHeight: 1.3 }}>{formattedTourTitle}</span>
                    </div>
                  </div>

                  <div style={{ width: "100%", height: "160px", borderRadius: "8px", border: "1.5px solid #000", overflow: "hidden", background: "#E5E7EB" }}>
                    <img src={tour.heroImage} alt={tour.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.88rem", fontWeight: 700, paddingTop: "6px", borderTop: "1px solid #D1D5DB" }}>
                    <div><span style={{ fontWeight: 800 }}>Date:</span> <span style={{ color: "#374151", fontWeight: 400 }}>{formattedSelectedDate}</span></div>
                    <div><span style={{ fontWeight: 800 }}>Number of people:</span> <span style={{ color: "#374151", fontWeight: 800 }}>{numPeople}</span></div>
                    <div><span style={{ fontWeight: 800 }}>Tour length:</span> <span style={{ color: "#374151", fontWeight: 800 }}>{selectedPackage}</span></div>
                    <div><span style={{ fontWeight: 800 }}>Price:</span> <span style={{ color: "#374151", fontWeight: 800 }}>{basePrice}€</span></div>
                  </div>
                </div>

                {/* Right Side: Booking Details Form Container */}
                <div style={{ background: "#383838", color: "#fff", padding: "26px 30px", borderRadius: "12px", border: "2px solid #000", boxShadow: "0 20px 40px rgba(0,0,0,0.2)" }}>
                  <form onSubmit={handleStep2Submit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 900, letterSpacing: "0.1em", textAlign: "center", textTransform: "uppercase", borderBottom: "1px solid #4B5563", paddingBottom: "10px" }}>
                      BOOKING DETAILS
                    </h3>

                    <div>
                      <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", marginBottom: "4px" }}>First and last name</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="John Smith"
                        style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1px solid #000", outline: "none", fontSize: "0.85rem", boxSizing: "border-box" }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", marginBottom: "4px" }}>Phone number</label>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <select
                          value={countryCode}
                          onChange={(e) => setCountryCode(e.target.value)}
                          style={{ background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 12px", borderRadius: "9999px", border: "1px solid #000", outline: "none", fontSize: "0.75rem", cursor: "pointer" }}
                        >
                          <option value="+1">🇺🇸 +1</option>
                          <option value="+44">🇬🇧 +44</option>
                          <option value="+34">🇪🇸 +34</option>
                          <option value="+33">🇫🇷 +33</option>
                          <option value="+49">🇩🇪 +49</option>
                          <option value="+971">🇦🇪 +971</option>
                          <option value="+91">🇮🇳 +91</option>
                        </select>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="555-0199"
                          style={{ flex: 1, background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1px solid #000", outline: "none", fontSize: "0.85rem", boxSizing: "border-box" }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", marginBottom: "4px" }}>Email address</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="john.smith@example.com"
                        style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1px solid #000", outline: "none", fontSize: "0.85rem", boxSizing: "border-box" }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", marginBottom: "4px" }}>Additional comments for the guide</label>
                      <textarea
                        rows={3}
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        placeholder="Any special requests or pickup notes..."
                        style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "10px 16px", borderRadius: "14px", border: "1px solid #000", outline: "none", fontSize: "0.85rem", resize: "none", boxSizing: "border-box" }}
                      />
                    </div>

                    <div style={{ paddingTop: "6px", textAlign: "center" }}>
                      <button
                        type="submit"
                        style={{ background: "#FF6B5A", color: "#000", fontFamily: "inherit", fontWeight: 900, fontSize: "1.2rem", textTransform: "uppercase", letterSpacing: "0.08em", padding: "14px 42px", borderRadius: "10px", border: "1px solid #FF6B5A", cursor: "pointer", boxShadow: "0 4px 14px rgba(255,107,90,0.3)" }}
                      >
                        REVIEW AND CHECKOUT
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: REVIEW & PAYMENT METHOD */}
          {step === 3 && (
            <div>
              {subStep3 === "method" && (
                <div>
                  <button
                    onClick={() => setStep(2)}
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "none", border: "none", fontSize: "1.05rem", fontWeight: 800, color: "#000", cursor: "pointer", marginBottom: "18px", padding: 0, fontFamily: "inherit" }}
                  >
                    ← <span style={{ fontWeight: 800 }}>Back to details</span>
                  </button>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "28px", alignItems: "start" }}>
                    {/* Left Dark Card: Payment Method Selection */}
                    <div style={{ background: "#383838", color: "#fff", padding: "26px 30px", borderRadius: "12px", border: "2px solid #000", boxShadow: "0 20px 40px rgba(0,0,0,0.2)" }}>
                      <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 900, letterSpacing: "0.1em", textAlign: "center", textTransform: "uppercase", borderBottom: "1px solid #4B5563", paddingBottom: "10px", marginBottom: "18px" }}>
                        PAYMENT METHOD
                      </h3>

                      <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontWeight: 700 }}>
                        <div
                          onClick={() => setPaymentMethod("card")}
                          style={{
                            display: "flex", alignItems: "center", gap: "12px", padding: "12px 14px", borderRadius: "8px", border: "1px solid #4B5563", cursor: "pointer",
                            background: paymentMethod === "card" ? "#ffffff" : "#2d2d2d",
                            color: paymentMethod === "card" ? "#000000" : "#ffffff",
                            transition: "all 0.15s ease"
                          }}
                        >
                          <div style={{ width: 18, height: 18, borderRadius: "50%", border: "2px solid #000", display: "flex", alignItems: "center", justifyContent: "center", background: paymentMethod === "card" ? "#FF6B5A" : "#fff" }}>
                            {paymentMethod === "card" && <Check style={{ width: 12, height: 12, color: "#000" }} />}
                          </div>
                          <span>Credit / Debit card (+2.2% fee)</span>
                        </div>

                        <div
                          onClick={() => setPaymentMethod("paypal")}
                          style={{
                            display: "flex", alignItems: "center", gap: "12px", padding: "12px 14px", borderRadius: "8px", border: "1px solid #4B5563", cursor: "pointer",
                            background: paymentMethod === "paypal" ? "#ffffff" : "#2d2d2d",
                            color: paymentMethod === "paypal" ? "#000000" : "#ffffff",
                            transition: "all 0.15s ease"
                          }}
                        >
                          <div style={{ width: 18, height: 18, borderRadius: "50%", border: "2px solid #000", display: "flex", alignItems: "center", justifyContent: "center", background: paymentMethod === "paypal" ? "#FF6B5A" : "#fff" }}>
                            {paymentMethod === "paypal" && <Check style={{ width: 12, height: 12, color: "#000" }} />}
                          </div>
                          <span>PayPal</span>
                        </div>

                        <div
                          onClick={() => setPaymentMethod("bank")}
                          style={{
                            display: "flex", alignItems: "center", gap: "12px", padding: "12px 14px", borderRadius: "8px", border: "1px solid #4B5563", cursor: "pointer",
                            background: paymentMethod === "bank" ? "#ffffff" : "#2d2d2d",
                            color: paymentMethod === "bank" ? "#000000" : "#ffffff",
                            transition: "all 0.15s ease"
                          }}
                        >
                          <div style={{ width: 18, height: 18, borderRadius: "50%", border: "2px solid #000", display: "flex", alignItems: "center", justifyContent: "center", background: paymentMethod === "bank" ? "#FF6B5A" : "#fff" }}>
                            {paymentMethod === "bank" && <Check style={{ width: 12, height: 12, color: "#000" }} />}
                          </div>
                          <span>Bank transfer</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Side: Pricing Calculation Breakdown & Action Button */}
                    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%", gap: "20px" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "14px", textAlign: "right", fontWeight: 700 }}>
                        <div>
                          <div style={{ display: "inline-block", background: "#fff", color: "#000", border: "2px solid #000", padding: "8px 24px", borderRadius: "9999px", fontSize: "1.1rem", marginBottom: "4px" }}>
                            {basePrice} €
                          </div>
                          <div style={{ fontSize: "0.72rem", textTransform: "uppercase", color: "#4B5563", fontWeight: 700 }}>SUBTOTAL</div>
                        </div>

                        {paymentMethod === "card" && (
                          <div>
                            <div style={{ display: "inline-block", background: "#fff", color: "#000", border: "2px solid #000", padding: "8px 24px", borderRadius: "9999px", fontSize: "1.1rem", marginBottom: "4px" }}>
                              {processingFee.toFixed(2).replace(".", ",")} €
                            </div>
                            <div style={{ fontSize: "0.72rem", textTransform: "uppercase", color: "#4B5563", fontWeight: 700 }}>PROCESSING FEE</div>
                          </div>
                        )}

                        <div>
                          <div style={{ display: "inline-block", background: "#fff", color: "#000", border: "2px solid #000", padding: "8px 24px", borderRadius: "9999px", fontSize: "1.2rem", fontWeight: 900, marginBottom: "4px" }}>
                            {totalPrice.toFixed(2).replace(".", ",")} €
                          </div>
                          <div style={{ fontSize: "0.72rem", textTransform: "uppercase", color: "#4B5563", fontWeight: 700 }}>TOTAL</div>
                        </div>
                      </div>

                      <div style={{ paddingTop: "12px", textAlign: "right" }}>
                        <button
                          onClick={handleProceedToPaymentMethod}
                          style={{ background: "#FF6B5A", color: "#000", fontFamily: "inherit", fontWeight: 900, fontSize: "1.2rem", textTransform: "uppercase", letterSpacing: "0.08em", padding: "14px 42px", borderRadius: "10px", border: "1px solid #FF6B5A", cursor: "pointer", boxShadow: "0 4px 14px rgba(255,107,90,0.3)" }}
                        >
                          PROCEED TO PAYMENT
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SubStep 3B-1: PayPal Payment View */}
              {subStep3 === "paypal_pay" && (
                <div>
                  <button
                    onClick={() => setSubStep3("method")}
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "none", border: "none", fontSize: "1.05rem", fontWeight: 800, color: "#000", cursor: "pointer", marginBottom: "18px", padding: 0, fontFamily: "inherit" }}
                  >
                    ← <span style={{ fontWeight: 800 }}>Back to payment method</span>
                  </button>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "28px", alignItems: "start" }}>
                    {/* Left Dark Card: PayPal Checkout */}
                    <div style={{ background: "#383838", color: "#fff", padding: "26px 30px", borderRadius: "12px", border: "2px solid #000", boxShadow: "0 20px 40px rgba(0,0,0,0.2)", display: "flex", flexDirection: "column", gap: "14px" }}>
                      <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 900, letterSpacing: "0.1em", textAlign: "center", textTransform: "uppercase", borderBottom: "1px solid #4B5563", paddingBottom: "10px" }}>
                        {paymentMethod === "card" ? "CREDIT / DEBIT CARD" : "PAYPAL CHECKOUT"}
                      </h3>
                      <p style={{ fontSize: "0.8rem", textAlign: "center", color: "#D1D5DB", margin: 0 }}>
                        {paymentMethod === "card"
                          ? "Pay securely by card — no PayPal account required. Processed by PayPal."
                          : "You'll be redirected to PayPal to complete your payment securely."}
                      </p>

                      <div style={{ paddingTop: "6px" }}>
                        <PayPalScriptProvider options={{ clientId: PAYPAL_CLIENT_ID, currency: "EUR", intent: "capture" }}>
                          <PayPalButtons
                            fundingSource={paymentMethod === "card" ? FUNDING.CARD : FUNDING.PAYPAL}
                            style={{ layout: "horizontal", height: 45 }}
                            disabled={isSubmitting}
                            forceReRender={[totalPrice, numPeople, selectedPackage, paymentMethod]}
                            createOrder={handlePaypalCreateOrder}
                            onApprove={async (data) => handlePaypalApprove(data.orderID)}
                            onCancel={() => setIsSubmitting(false)}
                            onError={() => {
                              setPaypalError("Payment failed. Please try again.");
                              setIsSubmitting(false);
                            }}
                          />
                        </PayPalScriptProvider>
                        {paypalError && (
                          <p style={{ color: "#FF6B5A", fontSize: "0.78rem", marginTop: "10px", fontWeight: 700 }}>{paypalError}</p>
                        )}
                      </div>
                    </div>

                    {/* Right Panel: Billing Information */}
                    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%", gap: "14px" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        <h4 style={{ margin: 0, fontSize: "0.92rem", fontWeight: 800, color: "#1F2937", textTransform: "uppercase" }}>
                          Please enter your information for billing purposes
                        </h4>

                        <div>
                          <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px", color: "#374151" }}>Billing address</label>
                          <input
                            type="text"
                            value={billingAddress}
                            onChange={(e) => setBillingAddress(e.target.value)}
                            placeholder="Street Address, City, Postal Code"
                            style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1.5px solid #9CA3AF", outline: "none", fontSize: "0.9rem", boxSizing: "border-box" }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px", color: "#374151" }}>
                            VAT number if paying as a company
                          </label>
                          <input
                            type="text"
                            value={vatNumber}
                            onChange={(e) => setVatNumber(e.target.value)}
                            placeholder="ESB12345678"
                            style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1.5px solid #9CA3AF", outline: "none", fontSize: "0.9rem", boxSizing: "border-box" }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px", color: "#374151" }}>
                            Passport number if paying as an individual
                          </label>
                          <input
                            type="text"
                            value={passportNumber}
                            onChange={(e) => setPassportNumber(e.target.value)}
                            placeholder="A12345678"
                            style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1.5px solid #9CA3AF", outline: "none", fontSize: "0.9rem", boxSizing: "border-box" }}
                          />
                        </div>
                      </div>

                      <div style={{ textAlign: "right", paddingTop: "12px", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "14px" }}>
                        <span style={{ fontSize: "0.9rem", textTransform: "uppercase", fontWeight: 800, color: "#1F2937", letterSpacing: "0.05em" }}>TOTAL</span>
                        <span style={{ background: "#fff", color: "#000", border: "2px solid #000", fontWeight: 900, fontSize: "1.35rem", padding: "10px 28px", borderRadius: "9999px", display: "inline-block", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
                          {totalPrice.toFixed(2).replace(".", ",")} €
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SubStep 3B-2: Bank Transfer Info View */}
              {subStep3 === "bank_info" && (
                <div>
                  <button
                    onClick={() => setSubStep3("method")}
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "none", border: "none", fontSize: "1.05rem", fontWeight: 800, color: "#000", cursor: "pointer", marginBottom: "18px", padding: 0, fontFamily: "inherit" }}
                  >
                    ← <span style={{ fontWeight: 800 }}>Back to payment method</span>
                  </button>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "28px", alignItems: "start" }}>
                    {/* Left Dark Card: Bank Account Details */}
                    <div style={{ background: "#383838", color: "#fff", padding: "26px 30px", borderRadius: "12px", border: "2px solid #000", boxShadow: "0 20px 40px rgba(0,0,0,0.2)", display: "flex", flexDirection: "column", gap: "14px" }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 900, letterSpacing: "0.1em", textAlign: "center", textTransform: "uppercase", borderBottom: "1px solid #4B5563", paddingBottom: "8px" }}>
                          BANK ACCOUNT INFORMATION
                        </h3>
                        <p style={{ fontSize: "0.75rem", textAlign: "center", color: "#D1D5DB", marginTop: "6px", marginBottom: "14px" }}>
                          Your booking will be confirmed upon receipt of payment
                        </p>

                        <div style={{ display: "flex", flexDirection: "column", gap: "5px", fontSize: "0.75rem", borderTop: "1px solid #4B5563", borderBottom: "1px solid #4B5563", padding: "10px 0", lineHeight: 1.4 }}>
                          <div><span style={{ fontWeight: 700 }}>Bank:</span> CAIXABANK</div>
                          <div><span style={{ fontWeight: 700 }}>Holder's name:</span> Arquitectura Lúdica S.L.</div>
                          <div><span style={{ fontWeight: 700 }}>Account Number:</span> 2100 0888 11 0200401845</div>
                          <div><span style={{ fontWeight: 700 }}>IBAN:</span> IBAN ES93 2100 0888 1102 0040 1845</div>
                          <div><span style={{ fontWeight: 700 }}>BIC (SWIFT):</span> CAIXESBBXXX</div>
                          <div><span style={{ fontWeight: 700 }}>Address:</span> C/ Via augusta 236 08021 Barcelona. Spain</div>
                          <div style={{ fontStyle: "italic", color: "#FF6B5A", paddingTop: "4px" }}>DO NOT CHARGE BANK TRANSFER EXPENSES</div>
                        </div>
                      </div>

                      <div style={{ paddingTop: "10px", textAlign: "center" }}>
                        <button
                          onClick={handleFinalizeBooking}
                          disabled={isSubmitting}
                          style={{ background: "#FF6B5A", color: "#000", fontFamily: "inherit", fontWeight: 900, fontSize: "1.25rem", textTransform: "uppercase", letterSpacing: "0.08em", padding: "14px 44px", borderRadius: "10px", border: "1px solid #FF6B5A", cursor: "pointer", boxShadow: "0 4px 14px rgba(255,107,90,0.3)", opacity: isSubmitting ? 0.5 : 1 }}
                        >
                          {isSubmitting ? "PROCESSING..." : "CONFIRM BOOKING"}
                        </button>
                      </div>
                    </div>

                    {/* Right Panel: Billing Information */}
                    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%", gap: "14px" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        <h4 style={{ margin: 0, fontSize: "0.92rem", fontWeight: 800, color: "#1F2937", textTransform: "uppercase" }}>
                          Please enter your information for billing purposes
                        </h4>

                        <div>
                          <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px", color: "#374151" }}>Billing address</label>
                          <input
                            type="text"
                            value={billingAddress}
                            onChange={(e) => setBillingAddress(e.target.value)}
                            placeholder="Street Address, City, Postal Code"
                            style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1.5px solid #9CA3AF", outline: "none", fontSize: "0.9rem", boxSizing: "border-box" }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px", color: "#374151" }}>
                            VAT number if paying as a company
                          </label>
                          <input
                            type="text"
                            value={vatNumber}
                            onChange={(e) => setVatNumber(e.target.value)}
                            placeholder="ESB12345678"
                            style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1.5px solid #9CA3AF", outline: "none", fontSize: "0.9rem", boxSizing: "border-box" }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px", color: "#374151" }}>
                            Passport number if paying as an individual
                          </label>
                          <input
                            type="text"
                            value={passportNumber}
                            onChange={(e) => setPassportNumber(e.target.value)}
                            placeholder="A12345678"
                            style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1.5px solid #9CA3AF", outline: "none", fontSize: "0.9rem", boxSizing: "border-box" }}
                          />
                        </div>
                      </div>

                      <div style={{ textAlign: "right", paddingTop: "12px", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "14px" }}>
                        <span style={{ fontSize: "0.9rem", textTransform: "uppercase", fontWeight: 800, color: "#1F2937", letterSpacing: "0.05em" }}>TOTAL</span>
                        <span style={{ background: "#fff", color: "#000", border: "2px solid #000", fontWeight: 900, fontSize: "1.35rem", padding: "10px 28px", borderRadius: "9999px", display: "inline-block", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
                          {basePrice} €
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: CONFIRMATION SCREEN */}
          {step === 4 && (
            <div style={{ padding: "12px 0", maxWidth: "680px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "20px", color: "#000" }}>
              <div style={{ background: "#fff", padding: "26px 30px", borderRadius: "12px", border: "2px solid #000", boxShadow: "0 10px 30px rgba(0,0,0,0.1)", display: "flex", flexDirection: "column", gap: "14px" }}>
                <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.1em", borderBottom: "2px solid #000", paddingBottom: "8px" }}>
                  CONFIRMATION DETAILS
                </h3>

                <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.88rem", lineHeight: 1.45 }}>
                  <div>
                    <span style={{ fontWeight: 700 }}>Booking ID:</span>{" "}
                    <span style={{ fontWeight: 900, fontSize: "1.05rem", color: "#FF6B5A" }}>{bookingId}</span>
                  </div>

                  <div>
                    <span style={{ fontWeight: 700 }}>Email Confirmation:</span> A confirmation email with your detailed itinerary and receipt has been sent to email address: <span style={{ textDecoration: "underline", fontWeight: 700 }}>{email || "j.smith@email.com"}</span>
                  </div>

                  <div>
                    <span style={{ fontWeight: 700 }}>Tour:</span> {formattedTourTitle}
                  </div>

                  <div>
                    <span style={{ fontWeight: 700 }}>Duration:</span> {selectedPackage === "4h" ? "4 Hours" : "8 Hours"}
                  </div>

                  <div>
                    <span style={{ fontWeight: 700 }}>People:</span> {numPeople}
                  </div>

                  <div>
                    <span style={{ fontWeight: 700 }}>Paid via:</span>{" "}
                    {paymentMethod === "bank" ? "Bank Transfer (CaixaBank)" : paymentMethod === "card" ? "Credit/Debit Card (via PayPal)" : "PayPal"}
                  </div>

                  <div>
                    <span style={{ fontWeight: 700 }}>Total Amount Paid:</span> €{totalPrice.toFixed(2).replace(".", ",")}
                  </div>

                  <p style={{ paddingTop: "6px", fontSize: "0.75rem", color: "#4B5563", fontWeight: 700, fontStyle: "italic", margin: 0 }}>
                    We will contact you shortly by email to confirm all the details.
                  </p>
                </div>
              </div>

              <div style={{ textAlign: "center", paddingTop: "8px" }}>
                <h2 style={{ margin: 0, fontSize: "1.4rem", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.12em", color: "#000" }}>
                  THANK YOU FOR YOUR BOOKING!
                </h2>
                <button
                  onClick={onClose}
                  style={{ marginTop: "16px", background: "#FF6B5A", color: "#000", fontFamily: "inherit", fontWeight: 900, fontSize: "0.95rem", textTransform: "uppercase", letterSpacing: "0.08em", padding: "12px 32px", borderRadius: "10px", border: "1px solid #FF6B5A", cursor: "pointer", boxShadow: "0 4px 10px rgba(255,107,90,0.25)" }}
                >
                  Close & Return to Tour
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
