import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import { PayPalScriptProvider, PayPalButtons, FUNDING } from "@paypal/react-paypal-js";
import { createTripInquiry, createPublicBooking, confirmPaypalOrder, fetchPaymentMethods, type PublicPaymentMethods } from "@/lib/api/client";
import { TourBankPaymentStatus, bankReturnUrl, readBankBookingParam } from "./TourBankPaymentStatus";
import { useLanguage, type Language } from "@/lib/i18n";
import { CountrySelect } from "./CountrySelect";
import { siteLanguageName } from "@/lib/language-options";
import {
  DEFAULT_LEAD_DAYS,
  dayStatus,
  isBookableStatus,
  isDateRefusal,
  loadTourCalendar,
  rulesFromTour,
  type TourCalendarRules,
} from "@/lib/tours/availability";
import { MapPin, Building2, ChevronLeft, Check, Landmark, Zap, Globe, ChevronDown, X, Lock, Mail, Sun, CloudSun } from "lucide-react";

const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID as string;

const LANGUAGES: { code: Language; label: string }[] = [
  { code: "ENG", label: "English" },
  { code: "ESP", label: "Spanish" },
  { code: "FRA", label: "French" },
  { code: "PORT", label: "Portuguese" },
  { code: "CAT", label: "Catalan" },
];

/** DD/MM/YYYY of a local calendar day (client feedback 25/11 #2.4: French format everywhere). */
function formatDMY(d: Date): string {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()}`;
}

/** Smooth unless the visitor asked for reduced motion. */
function scrollBehavior(): ScrollBehavior {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  } catch {
    return "smooth";
  }
}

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
    base_price_4h?: number;
    base_price_8h?: number;
    pricing_matrix?: Record<string, Record<string, number>>;
    operating_days?: string[];
    /** Admin booking calendar (client feedback 04/12): days opened / closed by hand. */
    open_dates?: string[];
    closed_dates?: string[];
    departures?: Array<{ date: string; capacity?: number; booked?: number }>;
  };
}

// Booking language code sent to the backend (shown in the admin Payments page).
const SITE_LANGUAGE_CODES: Record<Language, string> = { ENG: "en", ESP: "es", FRA: "fr", PORT: "pt", CAT: "ca" };

type Step = 1 | 2 | 3 | 4;
// "card" pays by credit/debit card without a PayPal account, via PayPal's card
// funding source (PayPalButtons fundingSource={FUNDING.CARD}) — still processed
// entirely through PayPal, not Stripe.
type PaymentMethod = "openbank" | "bank" | "paypal" | "card";
type SubStep3 = "method" | "bank_info" | "paypal_pay" | "bank_status";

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

function getMinBookingDate(leadDays: number = DEFAULT_LEAD_DAYS): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + leadDays);
  return d;
}

export function TourBookingModal({ isOpen, onClose, tour }: TourBookingModalProps) {
  const navigate = useNavigate();
  const isLocked = tour.is_bookable === false;
  const { language, setLanguage, t } = useLanguage();
  const [isLangOpen, setIsLangOpen] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<Step>(1);
  const [subStep3, setSubStep3] = useState<SubStep3>("method");

  // Client feedback 25/11 #2.14: the modal body is the scroll container; every step
  // (and payment sub-step) change starts at its top instead of where the last one ended.
  const bodyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bodyRef.current;
    if (el && el.scrollTop > 0) el.scrollTo({ top: 0, behavior: scrollBehavior() });
  }, [step, subStep3]);

  // Client feedback 04/12: the admin opens/closes single dates of the tour
  // (Manage Tour → Dates & Schedule). The page's copy of those rules can be a
  // few minutes old (server catalogue cache), so the modal reads them fresh
  // each time it opens; until then (or if that fails) the page's copy is used.
  const [liveRules, setLiveRules] = useState<TourCalendarRules | null>(null);
  const [dateRefusedNotice, setDateRefusedNotice] = useState<string | null>(null);
  const calendarRef = String(tour.slug || tour.id || "");
  const refreshCalendar = () => {
    loadTourCalendar(calendarRef).then((rules) => rules && setLiveRules(rules));
  };
  useEffect(() => {
    if (!isOpen || !calendarRef) return;
    let cancelled = false;
    loadTourCalendar(calendarRef).then((rules) => {
      if (!cancelled && rules) setLiveRules(rules);
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, calendarRef]);
  const calendarRules = useMemo(() => liveRules ?? rulesFromTour(tour), [liveRules, tour]);

  // Step 1 State - Enforce minimum advance booking requirement (20 days)
  const minBookingDate = useMemo(() => getMinBookingDate(calendarRules.leadDays), [calendarRules.leadDays]);
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);
  const [selectedDate, setSelectedDate] = useState<number | null>(null); // null until user selects a date
  const [currentMonth, setCurrentMonth] = useState<number>(() => minBookingDate.getMonth());
  const [currentYear, setCurrentYear] = useState<number>(() => minBookingDate.getFullYear());
  const [hoveredDate, setHoveredDate] = useState<number | null>(null);

  // A date picked before the fresh rules arrived, and closed in them, is dropped.
  useEffect(() => {
    if (selectedDate === null) return;
    const day = new Date(currentYear, currentMonth, selectedDate);
    if (!isBookableStatus(dayStatus(calendarRules, day, minBookingDate))) setSelectedDate(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calendarRules]);
  const [numPeople, setNumPeople] = useState<number>(2);
  const [selectedPackage, setSelectedPackage] = useState<"4h" | "8h">("4h");

  // Requirement 7: Schedule (morning/afternoon) and starting time
  const [preferredSchedule, setPreferredSchedule] = useState<"morning" | "afternoon">("morning");
  const [startingTime, setStartingTime] = useState<string>("10:00");

  // Step 2 State (Customer Details)
  // Client feedback 23/11 §10.1: the customer fields match the database —
  // first name / last name (users.first_name / last_name), email, phone,
  // country (users.country, no default, flags) and comments (bookings.notes).
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const fullName = `${firstName} ${lastName}`.trim();
  const [customerCountry, setCustomerCountry] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [comments, setComments] = useState("");

  // Step 3 State (Payment & Billing Details)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("openbank");
  const [bankTransferMode, setBankTransferMode] = useState<"instant" | "manual">("instant");
  const [bankBookingId, setBankBookingId] = useState<string | null>(null);
  const [bankRedirecting, setBankRedirecting] = useState(false);
  // Form fields 01/12: the billing address is structured (one we_travel.bookings
  // column per part) instead of one free-text line, plus consents.
  const [billing, setBilling] = useState({
    name: "",
    street: "",
    number: "",
    floor: "",
    postalCode: "",
    city: "",
    province: "",
    country: "",
  });
  const setBillingField = (key: keyof typeof billing, value: string) =>
    setBilling((b) => ({ ...b, [key]: value }));
  const billingAddress = [
    [billing.street, billing.number].filter(Boolean).join(" "),
    billing.floor,
    [billing.postalCode, billing.city].filter(Boolean).join(" "),
    billing.province,
    billing.country || customerCountry,
  ]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
  const [vatNumber, setVatNumber] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [newsletterOptIn, setNewsletterOptIn] = useState(false);
  const [billingError, setBillingError] = useState<string | null>(null);
  /** The first missing required billing / consent field, or null when complete. */
  const billingProblem = (): string | null => {
    if (!billing.street.trim() || !billing.postalCode.trim() || !billing.city.trim() || !(billing.country || customerCountry))
      return t("booking.billing_required", "Please fill in the billing address: street, postal code, city and country.");
    if (!vatNumber.trim() && !passportNumber.trim())
      return t("booking.vat_or_passport_required", "Please give a VAT number (company) or a passport number (individual).");
    if (!termsAccepted || !privacyAccepted)
      return t("booking.consents_required", "Please accept the booking conditions and the privacy policy.");
    return null;
  };
  const checkBilling = (): boolean => {
    const problem = billingProblem();
    setBillingError(problem);
    return !problem;
  };
  const [paypalError, setPaypalError] = useState<string | null>(null);
  const pendingPaypalContextRef = useRef<ReturnType<typeof buildBookingContext> | null>(null);

  // Step 4 Confirmation State
  const [bookingId, setBookingId] = useState("G000025");
  const [isSubmitting, setIsSubmitting] = useState(false);
  // cf261126 payments — Admin → Payments → Payment methods: which methods to offer and
  // the bank details. "card" is PayPal's card funding source (PayPal switch). Until
  // the settings load (or if they can't) every method shows — the booking endpoint
  // still refuses one that is switched off.
  const [paymentSettings, setPaymentSettings] = useState<PublicPaymentMethods | undefined>(undefined);
  const methodEnabled = (m: PaymentMethod) => {
    if (!paymentSettings) return true;
    if (m === "openbank") return paymentSettings.openbanking_enabled;
    if (m === "bank") return paymentSettings.bank_transfer_enabled;
    return paymentSettings.paypal_enabled;
  };
  const availableMethods = (["openbank", "bank", "card", "paypal"] as PaymentMethod[]).filter(methodEnabled);
  const methodAvailable = availableMethods.includes(paymentMethod);

  useEffect(() => {
    if (!methodAvailable && availableMethods.length > 0) {
      const next = availableMethods[0];
      setPaymentMethod(next);
      if (next === "openbank") setBankTransferMode("instant");
      if (next === "bank") setBankTransferMode("manual");
    }
  }, [methodAvailable, availableMethods.length]);

  useEffect(() => {
    setMounted(true);
    fetchPaymentMethods().then((pm) => pm && setPaymentSettings(pm));
    const paramId = readBankBookingParam();
    if (paramId) {
      setBankBookingId(paramId);
      setStep(3);
      setSubStep3("bank_status");
    }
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
  const defaultTierPricing = countryData.tiers[tierKey] || countryData.tiers["1-4"];
  const customTierPricing = tour.pricing_matrix && tour.pricing_matrix[tierKey];

  let price4h = customTierPricing?.["4h"];
  let price8h = customTierPricing?.["8h"];

  if (price4h === undefined) {
    if (tierKey === "1-4" && tour.base_price_4h) {
      price4h = tour.base_price_4h;
    } else if (tour.base_price_4h && countryData.tiers["1-4"]?.["4h"]) {
      const ratio = defaultTierPricing["4h"] / countryData.tiers["1-4"]["4h"];
      price4h = Math.round(tour.base_price_4h * ratio);
    } else {
      price4h = defaultTierPricing["4h"];
    }
  }

  if (price8h === undefined) {
    if (tierKey === "1-4" && tour.base_price_8h) {
      price8h = tour.base_price_8h;
    } else if (tour.base_price_8h && countryData.tiers["1-4"]?.["8h"]) {
      const ratio = defaultTierPricing["8h"] / countryData.tiers["1-4"]["8h"];
      price8h = Math.round(tour.base_price_8h * ratio);
    } else {
      price8h = defaultTierPricing["8h"];
    }
  }

  const tierPricing = { "4h": price4h, "8h": price8h };
  const basePrice = selectedPackage === "4h" ? tierPricing["4h"] : tierPricing["8h"];

  // Audio system addon for group size >= 20 pax
  const audioAddon = numPeople >= 20 ? numPeople * 6 : 0;
  const subtotal = basePrice + audioAddon;

  // Requirement 5: Tax calculation and Total before card commissions from beginning of booking
  const vatRate = tour.vat_rate !== undefined ? tour.vat_rate : countryData.vat_rate;
  const vatAmount = (subtotal * vatRate) / 100;
  const totalPriceBeforeFees = subtotal + vatAmount;
  const processingFee = paymentMethod === "card" ? totalPriceBeforeFees * 0.022 : 0;
  const totalPrice = totalPriceBeforeFees + processingFee;

  // Requirement 6: Maximum of two available tours/guides per tour
  const MAX_GUIDES = 2;

  const getBookedGuidesForDate = (dateStr: string): number => {
    let count = 0;
    try {
      const existingStr = localStorage.getItem("artch_tour_bookings");
      if (existingStr) {
        const list = JSON.parse(existingStr);
        if (Array.isArray(list)) {
          count += list.filter((b: any) => {
            const matchTour = String(b.tourId) === String(tour.id) || b.tourTitle === tour.title;
            const matchDate = b.departureDateIso === dateStr || (b.date && b.date.includes(dateStr));
            return matchTour && matchDate;
          }).length;
        }
      }
    } catch {
      /* ignore */
    }

    if (tour.departures && tour.departures.length > 0) {
      const dep = tour.departures.find((d) => {
        if (!d.date) return false;
        if (d.date === dateStr) return true;
        const parts = d.date.split("/");
        if (parts.length === 3) {
          return `${parts[2]}-${parts[0].padStart(2, "0")}-${parts[1].padStart(2, "0")}` === dateStr;
        }
        return false;
      });
      if (dep && typeof dep.booked === "number") {
        count = Math.max(count, dep.booked);
      }
    }

    return Math.min(MAX_GUIDES, count);
  };

  // Calendar rules of Manage Tour > Dates & Schedule (advance notice, closed /
  // opened days, departure list, weekly days — lib/tours/availability.ts).
  const statusOfDay = (dayNum: number) =>
    dayStatus(calendarRules, new Date(currentYear, currentMonth, dayNum), minBookingDate);

  // ...plus the client's maximum of 2 tours/guides per day.
  const isDateAvailable = (dayNum: number) => {
    if (!isBookableStatus(statusOfDay(dayNum))) return false;
    const monthStr = String(currentMonth + 1).padStart(2, "0");
    const dayStr = String(dayNum).padStart(2, "0");
    return getBookedGuidesForDate(`${currentYear}-${monthStr}-${dayStr}`) < MAX_GUIDES;
  };
  // A booking refused because the date closed meanwhile: back to the calendar
  // with fresh rules and a notice, never a success screen.
  const returnToCalendarAfterRefusal = (err: unknown) => {
    setDateRefusedNotice(
      (err instanceof Error && err.message) ||
        t("booking.date_no_longer_available", "This date is no longer available. Please choose another date."),
    );
    setSelectedDate(null);
    setSubStep3("method");
    setStep(1);
    refreshCalendar();
  };

  const localeMap: Record<Language, string> = {
    ENG: "en-US",
    ESP: "es-ES",
    FRA: "fr-FR",
    PORT: "pt-PT",
    CAT: "ca-ES",
  };
  const activeLocale = localeMap[language] || "en-US";

  const currentMonthName = new Date(currentYear, currentMonth).toLocaleDateString(activeLocale, { month: "long" });

  // DD/MM/YYYY in every language (client feedback 25/11 #2.4).
  const formattedSelectedDate = selectedDate
    ? formatDMY(new Date(currentYear, currentMonth, selectedDate))
    : "";

  const formattedTourTitle = (tour.title || "").toLowerCase().startsWith((tour.city || "").toLowerCase())
    ? tour.title
    : `${tour.city} - ${tour.title}`;

  const selectedDateFormatted = selectedDate
    ? `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(selectedDate).padStart(2, "0")}`
    : null;

  // Requirement 6: Available tours/guides count (max 2)
  const bookedGuides = selectedDateFormatted ? getBookedGuidesForDate(selectedDateFormatted) : 0;
  const availableGuides = Math.max(0, MAX_GUIDES - bookedGuides);
  const isFullyBooked = availableGuides <= 0;
  const isExceedingGroupLimit = numPeople > 40;

  // Fixed arrows navigation logic: disable navigating before earliest available booking month
  const isPrevMonthDisabled =
    currentYear < minBookingDate.getFullYear() ||
    (currentYear === minBookingDate.getFullYear() && currentMonth <= minBookingDate.getMonth());

  const handlePrevMonth = () => {
    if (isPrevMonthDisabled) return;
    setCurrentMonth((prev) => {
      if (prev === 0) {
        setCurrentYear((y) => y - 1);
        return 11;
      }
      return prev - 1;
    });
    setSelectedDate(null);
  };

  const handleNextMonth = () => {
    setCurrentMonth((prev) => {
      if (prev === 11) {
        setCurrentYear((y) => y + 1);
        return 0;
      }
      return prev + 1;
    });
    setSelectedDate(null);
  };

  const MORNING_TIMES = ["09:00", "09:30", "10:00", "10:30", "11:00"];
  const AFTERNOON_TIMES = ["14:00", "14:30", "15:00", "15:30", "16:00"];

  const handleStep1Submit = () => {
    if (!selectedDate) return;
    const selectedDateObj = new Date(currentYear, currentMonth, selectedDate);
    if (selectedDateObj < minBookingDate) return;
    if (isFullyBooked || isExceedingGroupLimit) {
      onClose();
      navigate({
        to: "/contact",
        search: {
          tour: tour.title,
          city: tour.city,
          groupSize: String(numPeople),
          date: formattedSelectedDate,
          message: isFullyBooked
            ? `Hello, I would like to request availability for the tour "${tour.title}" in ${tour.city} on ${formattedSelectedDate} (${preferredSchedule.toUpperCase()} at ${startingTime}) for ${numPeople} travelers as the scheduled guide slots are fully booked.`
            : `Hello, I would like to request a custom quote for the tour "${tour.title}" in ${tour.city} on ${formattedSelectedDate} for a large group of ${numPeople} travelers.`,
        } as any,
      });
      return;
    }
    setStep(2);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email || !customerCountry) return;
    setStep(3);
    setSubStep3("method");
  };

  const handleProceedToPaymentMethod = () => {
    if (!methodAvailable) return;
    if (paymentMethod === "openbank" || paymentMethod === "bank") {
      setBankTransferMode(paymentMethod === "openbank" ? "instant" : "manual");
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
    if (!firstName.trim() || !lastName.trim() || !email || !customerCountry) return;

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
      `Country: ${customerCountry}`,
      `Email: ${email}`,
      `Phone: ${[countryCode, phone.trim()].filter(Boolean).join(" ")}`,
      `Estimated Group Size: ${numPeople}`,
      `Customer Notes: ${comments || "N/A"}`,
      `----------------------------------`
    ].join("\n");

    const payload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      country: customerCountry || undefined,
      city: tour.city || undefined,
      email: email.trim(),
      phone: [countryCode, phone.trim()].filter(Boolean).join(" "),
      destination: tour.city,
      groupSize: numPeople,
      inquiryType: "Locked Tour Quote Request",
      message: fullMessage,
      // Client feedback 10.1: the visitor's site language (fixed English name, as the contact form sends).
      language: siteLanguageName(language),
      subscribeNewsletter: false,
      source: "Tours Website · tour-quote",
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
      `--- TOUR {t("booking.step2_title", "Customer Information")} ---`,
      `Booking ID: ${newBookingId}`,
      `Tour ID: ${tour.id || ""}`,
      `Tour: ${formattedTourTitle}`,
      `Date: ${formattedSelectedDate}`,
      `Schedule: ${preferredSchedule === "morning" ? "Morning" : "Afternoon"} at ${startingTime}`,
      `Duration Package: ${selectedPackage === "4h" ? "4 Hours" : "8 Hours"}`,
      `People: ${numPeople}`,
      `Payment Method: ${method === "openbank" ? "Pay by Instant Transfer (Global Payments)" : method === "bank" ? "Manual Bank Wire" : method === "card" ? "Credit/Debit Card (via PayPal, +2.2% fee)" : "PayPal"}`,
      `Base Price: €${subtotal.toFixed(2)}`,
      ...(vatRate > 0 ? [`VAT (${vatRate}%): €${vatAmount.toFixed(2)}`] : []),
      `Total Before Card Fees: €${totalPriceBeforeFees.toFixed(2)}`,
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

    if (!selectedDate) {
      throw new Error("Please select a date before proceeding.");
    }
    const selectedDateObj = new Date(currentYear, currentMonth, selectedDate);
    if (selectedDateObj < minBookingDate) {
      throw new Error("Bookings require at least 20 days advance notice.");
    }

    const newBookingObj = {
      id: newBookingId,
      tourId: tour.id ? String(tour.id) : "",
      tourTitle: tour.title,
      tourCity: tour.city,
      date: formattedSelectedDate,
      departureDateIso: departureDateIso,
      schedule: preferredSchedule,
      startTime: startingTime,
      package: `${selectedPackage === "4h" ? "4h" : "8h"} Tour`,
      packageType: selectedPackage,
      numPeople: numPeople,
      fullName: fullName,
      email: email.trim(),
      phone: [countryCode, phone.trim()].filter(Boolean).join(" "),
      comments: comments,
      paymentMethod: method,
      subtotal: subtotal,
      vatRate: vatRate,
      vatAmount: vatAmount,
      totalPriceBeforeFees: totalPriceBeforeFees,
      fee: processingFee,
      totalPrice: totalPrice,
      depositPaid: (method === "bank" || method === "openbank") ? 0 : totalPrice,
      balanceDue: (method === "bank" || method === "openbank") ? totalPrice : 0,
      status: (method === "bank" || method === "openbank") ? "pending" : "confirmed",
      billingAddress: billingAddress,
      vatNumber: vatNumber,
      passportNumber: passportNumber,
      createdAt: new Date().toISOString(),
    };

    const inquiryPayload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      country: customerCountry || undefined,
      city: tour.city || undefined,
      email: email.trim(),
      phone: [countryCode, phone.trim()].filter(Boolean).join(" "),
      destination: tour.city,
      groupSize: numPeople,
      inquiryType: `Tour Booking (${selectedPackage.toUpperCase()} - ${preferredSchedule === "morning" ? "Morning" : "Afternoon"} ${startingTime})`,
      message: fullMessage,
      language: siteLanguageName(language),
      subscribeNewsletter: newsletterOptIn,
      privacyConsent: privacyAccepted || undefined,
      packageType: selectedPackage,
      preferredDate: departureDateIso || undefined,
      source: "Tours Website · tour-booking",
    };

    const bookingPayload = {
      tripSlug: String(tour.slug || tour.id || ""),
      name: fullName,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      country: customerCountry || undefined,
      comments: comments.trim() || undefined,
      email: email.trim(),
      phone: [countryCode, phone.trim()].filter(Boolean).join(" "),
      travelers: numPeople,
      paymentMethod: method === "openbank" ? "openbank" : method === "bank" ? "bank" : "paypal",
      tourDuration: selectedPackage,
      fundingSource: method === "card" ? "card" : undefined,
      departureDate: departureDateIso,
      tourId: tour.id ? String(tour.id) : undefined,
      language: SITE_LANGUAGE_CODES[language],
      // Only Open Banking returns from the bank; "bank" is the manual wire transfer.
      bank_return_url: method === "openbank" ? bankReturnUrl() : undefined,
      // Form fields 01/12: every field of this form has its own bookings column.
      schedule: preferredSchedule,
      startingTime: startingTime || undefined,
      billingName: billing.name.trim() || fullName,
      billingVatNumber: vatNumber.trim() || undefined,
      billingStreet: billing.street.trim() || undefined,
      billingNumber: billing.number.trim() || undefined,
      billingFloor: billing.floor.trim() || undefined,
      billingPostalCode: billing.postalCode.trim() || undefined,
      billingCity: billing.city.trim() || undefined,
      billingProvince: billing.province.trim() || undefined,
      billingCountry: billing.country || customerCountry || undefined,
      passportNumber: passportNumber.trim() || undefined,
      termsAccepted,
      privacyConsent: privacyAccepted,
      subscribeNewsletter: newsletterOptIn,
    };

    return { newBookingObj, inquiryPayload, bookingPayload, departureDateIso };
  }

  const handleOpenbankSubmit = async () => {
    if (!checkBilling()) return;
    setIsSubmitting(true);
    setBankRedirecting(true);
    setPaypalError(null);
    const ctx = buildBookingContext("openbank");
    createTripInquiry(ctx.inquiryPayload).catch(() => {});
    try {
      const res = await createPublicBooking(ctx.bookingPayload);
      if (res.bank_redirect_url) {
        window.location.href = res.bank_redirect_url;
        return;
      }
      setBankBookingId(res.id);
      setSubStep3("bank_status");
    } catch (err) {
      if (isDateRefusal(err)) return returnToCalendarAfterRefusal(err);
      setPaypalError(err instanceof Error ? err.message : "Could not start instant bank payment.");
    } finally {
      setIsSubmitting(false);
      setBankRedirecting(false);
    }
  };


  // Form fields 01/12: structured billing address (shown in both payment views).
  const billingLabelStyle = { display: "block", fontSize: "0.82rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px", color: "#374151" } as const;
  const billingInputStyle = { width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1.5px solid #9CA3AF", outline: "none", fontSize: "0.9rem", boxSizing: "border-box" } as const;
  // Client feedback 02/12 §1.6: never longer than the we_travel.bookings
  // billing_* column (and the public booking API's max_length).
  const BILLING_MAX: Record<keyof typeof billing, number> = {
    name: 200, street: 200, number: 30, floor: 60, postalCode: 20, city: 120, province: 120, country: 120,
  };
  const billingText = (key: keyof typeof billing, label: string, required: boolean, autoComplete: string) => (
    <div>
      <label style={billingLabelStyle} htmlFor={`billing-${key}`}>
        {label}
        {required ? " *" : ""}
      </label>
      <input
        id={`billing-${key}`}
        type="text"
        value={billing[key]}
        maxLength={BILLING_MAX[key]}
        autoComplete={autoComplete}
        aria-required={required || undefined}
        onChange={(e) => setBillingField(key, e.target.value)}
        style={billingInputStyle}
      />
    </div>
  );
  function renderBillingAddressFields() {
    return (
      <div style={{ display: "grid", gap: "10px" }}>
        {billingText("name", t("booking.billing_name", "Name or company on the invoice"), false, "organization")}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "10px" }}>
          {billingText("street", t("booking.street", "Street"), true, "address-line1")}
          {billingText("number", t("booking.street_number", "Number"), false, "address-line2")}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          {billingText("floor", t("booking.floor_door", "Floor / door"), false, "address-line3")}
          {billingText("postalCode", t("booking.postal_code", "Postal code"), true, "postal-code")}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          {billingText("city", t("booking.city", "City"), true, "address-level2")}
          {billingText("province", t("booking.province", "Province / state"), false, "address-level1")}
        </div>
        <div>
          <label style={billingLabelStyle}>{t("booking.country", "Country")} *</label>
          <div style={{ position: "relative", background: "#fff", color: "#000", border: "1.5px solid #9CA3AF", borderRadius: "9999px", padding: "0 8px" }}>
            <CountrySelect
              value={billing.country || customerCountry}
              onChange={(_c, value) => setBillingField("country", value)}
              ariaLabel={t("booking.country", "Country")}
            />
          </div>
        </div>
      </div>
    );
  }
  function renderConsents() {
    const row = { display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "0.8rem", fontWeight: 700, color: "#1F2937", cursor: "pointer", lineHeight: 1.35 } as const;
    return (
      <div style={{ display: "grid", gap: "8px", paddingTop: "4px" }}>
        <label style={row}>
          <input type="checkbox" checked={termsAccepted} onChange={(e) => { setTermsAccepted(e.target.checked); setBillingError(null); }} style={{ marginTop: "2px" }} />
          <span>{t("booking.accept_terms", "I accept the general booking conditions")} *</span>
        </label>
        <label style={row}>
          <input type="checkbox" checked={privacyAccepted} onChange={(e) => { setPrivacyAccepted(e.target.checked); setBillingError(null); }} style={{ marginTop: "2px" }} />
          <span>
            {t("booking.accept_privacy", "I have read and accept the")}{" "}
            <a href="/legal-note" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>
              {t("booking.privacy_policy", "Legal notice and privacy policy")}
            </a>{" "}
            *
          </span>
        </label>
        <label style={row}>
          <input type="checkbox" checked={newsletterOptIn} onChange={(e) => setNewsletterOptIn(e.target.checked)} style={{ marginTop: "2px" }} />
          <span>{t("booking.newsletter_opt_in", "Get future email updates from Artchitectours")}</span>
        </label>
        {billingError && (
          <p role="alert" style={{ color: "#FF6B5A", fontSize: "0.78rem", margin: 0, fontWeight: 700 }}>{billingError}</p>
        )}
      </div>
    );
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
        match.booked = (match.booked || 0) + 1;
      }
    }
    setStep(4);
  }

  const handleFinalizeBooking = async () => {
    if (!checkBilling()) return;
    setIsSubmitting(true);
    const { newBookingObj, inquiryPayload, bookingPayload, departureDateIso } = buildBookingContext("bank");
    let refusal: unknown = null;
    try {
      const [, booking] = await Promise.allSettled([
        createTripInquiry(inquiryPayload),
        createPublicBooking(bookingPayload),
      ]);
      if (booking.status === "rejected" && isDateRefusal(booking.reason)) refusal = booking.reason;
    } finally {
      if (refusal) returnToCalendarAfterRefusal(refusal);
      else finalizeLocally(newBookingObj, departureDateIso);
      setIsSubmitting(false);
    }
  };

  const handlePaypalCreateOrder = async (): Promise<string> => {
    if (!checkBilling()) {
      throw new Error(billingProblem() || "Billing details missing");
    }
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
      if (isDateRefusal(err)) returnToCalendarAfterRefusal(err);
      else setPaypalError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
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
        <style>{`
          @media (max-width: 768px) {
            .booking-modal-grid {
              grid-template-columns: 1fr !important;
              gap: 20px !important;
            }
            .booking-modal-header h2 {
              font-size: 1.25rem !important;
            }
            .booking-modal-body {
              padding: 16px 14px !important;
            }
          }
        `}</style>

        {/* Top Header */}
        <div className="booking-modal-header" style={{ padding: "20px 28px 16px 28px", borderBottom: "1px solid #E5E7EB", background: "#F4F4F4", flexShrink: 0 }}>
          <div style={{ position: "relative", width: "100%", textAlign: "center" }}>
            {/* Increased font size for BOOK YOUR ARCHITECTURE TOUR */}
            <h2 style={{ margin: 0, fontSize: "1.85rem", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.15em", color: "#000" }}>
              {t("booking.modal_title", "BOOK YOUR ARCHITECTURE TOUR")}
            </h2>

            {/* Step indicator */}
            <div style={{ marginTop: "6px", fontSize: "0.85rem", fontWeight: 600, letterSpacing: "0.03em", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
              <span style={{ color: step === 1 ? "#FF6B5A" : "#6B7280", fontWeight: step === 1 ? 800 : 500 }}>
                {t("booking.step1_label", "Select tour & date")}
              </span>
              <span style={{ color: "#9CA3AF" }}>→</span>
              <span style={{ color: step === 2 ? "#FF6B5A" : "#6B7280", fontWeight: step === 2 ? 800 : 500 }}>
                {t("booking.step2_label", "Enter your details")}
              </span>
              <span style={{ color: "#9CA3AF" }}>→</span>
              <span style={{ color: step >= 3 ? "#FF6B5A" : "#6B7280", fontWeight: step >= 3 ? 800 : 500 }}>
                {t("booking.step3_label", "Review & confirm")}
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
                  <Globe size={13} aria-hidden="true" /> {language} <ChevronDown size={12} aria-hidden="true" />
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
                <X size={20} strokeWidth={2.5} aria-hidden="true" style={{ display: "block" }} />
              </button>
            </div>
          </div>

          {/* Step 3 & 4 Breadcrumb banner */}
          {step >= 3 && (
            <div style={{ marginTop: "12px", paddingTop: "8px", borderTop: "1px solid #E5E7EB", fontSize: "0.92rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", textAlign: "center", color: "#000" }}>
              {tour.city} · {tour.title} · {selectedPackage.toUpperCase()} TOUR · {numPeople} PEOPLE · {formattedSelectedDate} · {preferredSchedule.toUpperCase()} ({startingTime})
            </div>
          )}
        </div>

        {/* Scrollable Modal Content Body */}
        <div ref={bodyRef} className="booking-modal-body" style={{ padding: "22px 28px", overflowY: "auto", flex: 1, boxSizing: "border-box" }}>
          {/* STEP 1: SELECT TOUR & DATE OR LOCKED ENQUIRY */}
          {step === 1 && (
            isLocked ? (
              <form onSubmit={handleLockedInquirySubmit}>
                <button
                  type="button"
                  onClick={onClose}
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "none", border: "none", fontSize: "1.05rem", fontWeight: 800, color: "#000", cursor: "pointer", marginBottom: "16px", padding: 0, fontFamily: "inherit" }}
                >
                  ← <span style={{ fontWeight: 800 }}>{t("booking.back_to_tour", "Back to tour description")}</span>
                </button>

                <div style={{ background: "#FEF2F2", border: "1.5px solid #F87171", borderRadius: "10px", padding: "16px", marginBottom: "20px" }}>
                  <div style={{ fontWeight: 900, fontSize: "1rem", color: "#991B1B", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "4px" }}>
                    <Lock size={15} strokeWidth={2.5} aria-hidden="true" style={{ display: "inline", verticalAlign: "-2px", marginRight: "6px" }} />
                    {t("booking.locked_title", "Direct Online Booking On Request")}
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#7F1D1D", lineHeight: "1.4" }}>
                    {t("booking.locked_desc_prefix", "Direct online booking is locked for this tour as guide availability must be confirmed. Please submit your enquiry below and our local architect coordinator in")} <strong>{tour.city}</strong> {t("booking.locked_desc_suffix", "will send a custom proposal & quotation within 24–48 hours.")}
                  </div>
                </div>

                <div className="booking-modal-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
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
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>{t("booking.first_name", "First name")} *</label>
                        <input
                          type="text"
                          required
                          autoComplete="given-name"
                          value={firstName}
                          maxLength={120}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="John"
                          style={{ width: "100%", padding: "8px 12px", border: "1.5px solid #000", borderRadius: "6px", fontFamily: "inherit", fontWeight: 600, fontSize: "0.88rem" }}
                        />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>{t("booking.last_name", "Last name")} *</label>
                        <input
                          type="text"
                          required
                          autoComplete="family-name"
                          value={lastName}
                          maxLength={120}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="Smith"
                          style={{ width: "100%", padding: "8px 12px", border: "1.5px solid #000", borderRadius: "6px", fontFamily: "inherit", fontWeight: 600, fontSize: "0.88rem" }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>{t("booking.email_address_req", "Email Address *")}</label>
                      <input
                        type="email"
                        required
                        value={email}
                        maxLength={254}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. john@example.com"
                        style={{ width: "100%", padding: "8px 12px", border: "1.5px solid #000", borderRadius: "6px", fontFamily: "inherit", fontWeight: 600, fontSize: "0.88rem" }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>{t("booking.country", "Country")} *</label>
                      <div style={{ position: "relative", background: "#fff", color: "#000", border: "1.5px solid #000", borderRadius: "6px" }}>
                        <CountrySelect
                          required
                          value={customerCountry}
                          onChange={(c, value) => {
                            setCustomerCountry(value);
                            if (c && !phoneCountryCode) {
                              setPhoneCountryCode(c.code);
                              setCountryCode(c.dial);
                            }
                          }}
                          ariaLabel={t("booking.country", "Country")}
                        />
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1.3fr 0.7fr", gap: "10px" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>{t("booking.phone", "Phone")}</label>
                        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px", background: "#fff", border: "1.5px solid #000", borderRadius: "6px", padding: "0 6px" }}>
                            <div style={{ position: "relative", minWidth: "104px", color: "#000" }}>
                            <CountrySelect
                              variant="dial"
                              value={phoneCountryCode}
                              onChange={(c) => {
                                setPhoneCountryCode(c?.code ?? "");
                                setCountryCode(c?.dial ?? "");
                              }}
                              ariaLabel={t("form.label.phone_country", "Country calling code")}
                            />
                          </div>
                          </div>
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="555-0199"
                            style={{ flex: 1, padding: "8px 12px", border: "1.5px solid #000", borderRadius: "6px", fontFamily: "inherit", fontWeight: 600, fontSize: "0.88rem" }}
                          />
                        </div>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>{t("booking.estimated_pax", "Estimated Pax")}</label>
                        <select
                          value={numPeople}
                          onChange={(e) => setNumPeople(Number(e.target.value))}
                          style={{ width: "100%", padding: "8px 12px", border: "1.5px solid #000", borderRadius: "6px", fontFamily: "inherit", fontWeight: 800, fontSize: "0.88rem" }}
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20, 30].map(n => <option key={n} value={n}>{n} {t("booking.people_unit", "People")}</option>)}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>{t("booking.notes_special_requests", "Notes / Special Requests")}</label>
                      <textarea
                        rows={3}
                        value={comments}
                        maxLength={4000}
                        onChange={(e) => setComments(e.target.value)}
                        placeholder={t("booking.locked_placeholder", "Specify preferred dates, language preferences, or specific architectural interests...")}
                        style={{ width: "100%", padding: "8px 12px", border: "1.5px solid #000", borderRadius: "6px", fontFamily: "inherit", fontWeight: 500, fontSize: "0.82rem", resize: "none" }}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      style={{ width: "100%", marginTop: "8px", background: "#FF6B5A", color: "#fff", border: "1.5px solid #FF6B5A", padding: "12px", borderRadius: "8px", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.08em", fontSize: "0.95rem", cursor: "pointer" }}
                    >
                      {isSubmitting ? t("form.sending", "Submitting Enquiry...") : (
                        <>
                          {t("booking.submit_inquiry", "SEND ENQUIRY BY EMAIL")}
                          <Mail size={16} aria-hidden="true" style={{ display: "inline", verticalAlign: "-3px", marginLeft: "8px" }} />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            ) : (
            <div>
              {/* Back button with arrow and bold text (Requirement 2) */}
              <button
                type="button"
                onClick={onClose}
                style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "none", border: "none", fontSize: "1.05rem", fontWeight: 800, color: "#000", cursor: "pointer", marginBottom: "16px", padding: 0, fontFamily: "inherit" }}
              >
                ← <span style={{ fontWeight: 800 }}>{t("booking.back_to_tour", "Back to tour description")}</span>
              </button>

              <div className="booking-modal-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "28px", alignItems: "start" }}>
                {/* Left Column: Destination, Tour, Image, Date Specs, Schedule, Package Cards & Pricing Breakdown */}
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "0.88rem" }}>
                    <MapPin style={{ width: 18, height: 18, color: "#000", flexShrink: 0, marginTop: 2 }} />
                    <div style={{ fontSize: "0.88rem" }}>
                      <span style={{ textTransform: "uppercase", fontWeight: 800, color: "#000" }}>{t("booking.destination_label", "DESTINATION:")}</span>{" "}
                      <span style={{ fontWeight: 400, color: "#000" }}>{tour.city}</span>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "0.88rem" }}>
                    <Building2 style={{ width: 18, height: 18, color: "#000", flexShrink: 0, marginTop: 2 }} />
                    <div style={{ fontSize: "0.88rem" }}>
                      <span style={{ textTransform: "uppercase", fontWeight: 800, color: "#000" }}>{t("booking.tour_label", "TOUR:")}</span>{" "}
                      <span style={{ fontWeight: 400, color: "#000", lineHeight: 1.3 }}>{formattedTourTitle}</span>
                    </div>
                  </div>

                  {/* Rectangular Tour Image */}
                  <div style={{ width: "100%", height: "160px", borderRadius: "8px", border: "1.5px solid #000", overflow: "hidden", background: "#E5E7EB" }}>
                    <img
                      src={tour.heroImage}
                      alt={tour.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </div>

                  {/* Show Date, Availability, Schedule & Package cards ONLY after user selects an available date */}
                  {selectedDate !== null && (
                    <>
                      {/* Date, Availability (Req 6) & People selector */}
                      <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.88rem", color: "#000" }}>
                        <div>
                          <span style={{ fontWeight: 800 }}>{t("booking.date_label", "Date:")}</span> <span style={{ fontWeight: 500, color: "#374151" }}>{formattedSelectedDate}</span>
                        </div>
                        <div>
                          <span style={{ fontWeight: 800 }}>{t("booking.availability_label", "Availability:")}</span>{" "}
                          {availableGuides > 0 ? (
                            <span style={{ color: "#059669", fontWeight: 800 }}>
                              {availableGuides === 2
                                ? t("booking.avail_2", "2 tours/guides available")
                                : t("booking.avail_1", "1 tour/guide available (Last spot!)")}
                            </span>
                          ) : (
                            <span style={{ color: "#DC2626", fontWeight: 800 }}>
                              {t("booking.fully_booked", "Fully booked (0 tours/guides available)")}
                            </span>
                          )}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "2px" }}>
                          <span style={{ fontWeight: 800 }}>{t("booking.num_people", "Number of people:")}</span>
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
                          {numPeople > 40 && (
                            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#FF6B5A" }}>{t("booking.large_group", "(Large Group)")}</span>
                          )}
                        </div>
                      </div>

                      {/* Requirement 7: Preferred Schedule (Morning/Afternoon) & Starting Time */}
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "2px", padding: "10px 12px", background: "#fff", border: "1.5px solid #000", borderRadius: "8px" }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                          <span style={{ fontWeight: 800, fontSize: "0.82rem", textTransform: "uppercase" }}>{t("booking.schedule_label", "Schedule:")}</span>
                          <div style={{ display: "flex", gap: "6px" }}>
                            <button
                              type="button"
                              onClick={() => {
                                setPreferredSchedule("morning");
                                if (!MORNING_TIMES.includes(startingTime)) setStartingTime("10:00");
                              }}
                              style={{
                                padding: "5px 12px",
                                borderRadius: "6px",
                                border: "1.5px solid #000",
                                background: preferredSchedule === "morning" ? "#FF6B5A" : "#fff",
                                color: "#000",
                                fontFamily: "inherit",
                                fontWeight: 800,
                                fontSize: "0.78rem",
                                cursor: "pointer",
                                transition: "all 0.15s ease",
                              }}
                            >
                              <Sun size={13} aria-hidden="true" style={{ display: "inline", verticalAlign: "-2px", marginRight: "4px" }} />
                              {t("booking.schedule_morning", "Morning")}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPreferredSchedule("afternoon");
                                if (!AFTERNOON_TIMES.includes(startingTime)) setStartingTime("15:00");
                              }}
                              style={{
                                padding: "5px 12px",
                                borderRadius: "6px",
                                border: "1.5px solid #000",
                                background: preferredSchedule === "afternoon" ? "#FF6B5A" : "#fff",
                                color: "#000",
                                fontFamily: "inherit",
                                fontWeight: 800,
                                fontSize: "0.78rem",
                                cursor: "pointer",
                                transition: "all 0.15s ease",
                              }}
                            >
                              <CloudSun size={13} aria-hidden="true" style={{ display: "inline", verticalAlign: "-2px", marginRight: "4px" }} />
                              {t("booking.schedule_afternoon", "Afternoon")}
                            </button>
                          </div>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                          <span style={{ fontWeight: 800, fontSize: "0.82rem" }}>{t("booking.starting_time", "Starting Time:")}</span>
                          <select
                            value={startingTime}
                            onChange={(e) => setStartingTime(e.target.value)}
                            style={{
                              padding: "4px 10px",
                              borderRadius: "6px",
                              border: "1.5px solid #000",
                              background: "#fff",
                              color: "#000",
                              fontFamily: "inherit",
                              fontWeight: 800,
                              fontSize: "0.82rem",
                              cursor: "pointer",
                            }}
                          >
                            {(preferredSchedule === "morning" ? MORNING_TIMES : AFTERNOON_TIMES).map((t) => (
                              <option key={t} value={t}>
                                {t} {preferredSchedule === "morning" ? "AM" : "PM"}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Package Cards with 21% VAT and Total (Requirement 5) */}
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "2px" }}>
                        {/* 4h Package Card */}
                        {(() => {
                          const base4h = tierPricing["4h"];
                          const vat4h = (base4h * vatRate) / 100;
                          const total4h = base4h + vat4h;
                          return (
                            <div
                              onClick={() => setSelectedPackage("4h")}
                              style={{
                                border: "2px solid #000",
                                padding: "10px 12px",
                                borderRadius: "8px",
                                cursor: "pointer",
                                background: selectedPackage === "4h" ? "#ffffff" : "#F3F4F6",
                                transition: "all 0.15s ease",
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "space-between"
                              }}
                            >
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span style={{ fontWeight: 800, fontSize: "0.92rem", color: "#000" }}>{t("booking.tour_4h", "4h Tour")}</span>
                                <div style={{ width: 16, height: 16, borderRadius: "50%", border: "2px solid #000", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff" }}>
                                  {selectedPackage === "4h" && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#000" }} />}
                                </div>
                              </div>
                              {vatRate > 0 ? (
                                <div style={{ marginTop: "6px" }}>
                                  <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#4B5563" }}>
                                    Base: {base4h} €
                                  </div>
                                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#6B7280" }}>
                                    + {vat4h.toFixed(2).replace(".", ",")} € ({vatRate}% VAT)
                                  </div>
                                  <div style={{ marginTop: "2px", fontSize: "0.92rem", fontWeight: 900, color: "#000" }}>
                                    Total: {total4h.toFixed(2).replace(".", ",")} €
                                  </div>
                                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#4B5563" }}>
                                    ({numPeople > 40 ? `${numPeople} pax` : `${tierKey} pax`})
                                  </div>
                                </div>
                              ) : (
                                <div style={{ marginTop: "10px" }}>
                                  <div style={{ fontSize: "0.92rem", fontWeight: 900, color: "#000" }}>{base4h} €</div>
                                  <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "#4B5563" }}>({numPeople > 40 ? `${numPeople} pax` : `${tierKey} pax`})</div>
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {/* 8h Package Card */}
                        {(() => {
                          const base8h = tierPricing["8h"];
                          const vat8h = (base8h * vatRate) / 100;
                          const total8h = base8h + vat8h;
                          return (
                            <div
                              onClick={() => setSelectedPackage("8h")}
                              style={{
                                border: "2px solid #000",
                                padding: "10px 12px",
                                borderRadius: "8px",
                                cursor: "pointer",
                                background: selectedPackage === "8h" ? "#ffffff" : "#F3F4F6",
                                transition: "all 0.15s ease",
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "space-between"
                              }}
                            >
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span style={{ fontWeight: 800, fontSize: "0.92rem", color: "#000" }}>{t("booking.tour_8h", "8h Tour")}</span>
                                <div style={{ width: 16, height: 16, borderRadius: "50%", border: "2px solid #000", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff" }}>
                                  {selectedPackage === "8h" && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#000" }} />}
                                </div>
                              </div>
                              {vatRate > 0 ? (
                                <div style={{ marginTop: "6px" }}>
                                  <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#4B5563" }}>
                                    Base: {base8h} €
                                  </div>
                                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#6B7280" }}>
                                    + {vat8h.toFixed(2).replace(".", ",")} € ({vatRate}% VAT)
                                  </div>
                                  <div style={{ marginTop: "2px", fontSize: "0.92rem", fontWeight: 900, color: "#000" }}>
                                    Total: {total8h.toFixed(2).replace(".", ",")} €
                                  </div>
                                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#4B5563" }}>
                                    ({numPeople > 40 ? `${numPeople} pax` : `${tierKey} pax`})
                                  </div>
                                </div>
                              ) : (
                                <div style={{ marginTop: "10px" }}>
                                  <div style={{ fontSize: "0.92rem", fontWeight: 900, color: "#000" }}>{base8h} €</div>
                                  <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "#4B5563" }}>({numPeople > 40 ? `${numPeople} pax` : `${tierKey} pax`})</div>
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>

                      {/* Requirement 5: Price breakdown showing VAT and Total before card commissions from beginning */}
                      <div style={{ background: "#ffffff", border: "1.5px solid #000", borderRadius: "8px", padding: "10px 14px", marginTop: "4px", display: "flex", flexDirection: "column", gap: "4px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", fontWeight: 700 }}>
                          <span style={{ color: "#4B5563" }}>{t("booking.base_price", "Base price:")}</span>
                          <span style={{ color: "#000" }}>{subtotal} €</span>
                        </div>
                        {vatRate > 0 && (
                          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", fontWeight: 700 }}>
                            <span style={{ color: "#4B5563" }}>{t("booking.vat_label", "VAT")} ({vatRate}%):</span>
                            <span style={{ color: "#000" }}>+{vatAmount.toFixed(2).replace(".", ",")} €</span>
                          </div>
                        )}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: "0.95rem", fontWeight: 900, borderTop: "1.5px solid #E5E7EB", paddingTop: "5px", marginTop: "2px" }}>
                          <span>{t("booking.total_before_card_fee", "Total (before card fee):")}</span>
                          <span style={{ color: "#000", fontSize: "1.05rem" }}>
                            {totalPriceBeforeFees.toFixed(2).replace(".", ",")} €
                          </span>
                        </div>
                        <div style={{ fontSize: "0.68rem", color: "#6B7280", textAlign: "right" }}>
                          {t("booking.pre_commission_price", "(pre-commission price)")}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Right Column: Month Navigation with Fixed Arrows & Rectangular Calendar Grid */}
                <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
                  <div>
                    {/* Requirement 4: Fixed position arrows for previous/next month navigation */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", marginBottom: "12px", padding: "0 2px" }}>
                      <button
                        type="button"
                        onClick={handlePrevMonth}
                        disabled={isPrevMonthDisabled}
                        aria-label="Previous month"
                        style={{
                          width: "36px",
                          height: "36px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "#fff",
                          border: "1.5px solid #000",
                          borderRadius: "6px",
                          fontSize: "1.15rem",
                          fontWeight: 800,
                          cursor: isPrevMonthDisabled ? "not-allowed" : "pointer",
                          opacity: isPrevMonthDisabled ? 0.35 : 1,
                          flexShrink: 0,
                          fontFamily: "inherit",
                          transition: "all 0.15s ease",
                        }}
                      >
                        ←
                      </button>
                      <span style={{ fontSize: "1.15rem", fontWeight: 900, letterSpacing: "0.04em", color: "#000", textAlign: "center", textTransform: "uppercase", flex: 1 }}>
                        {currentMonthName} {currentYear}
                      </span>
                      <button
                        type="button"
                        onClick={handleNextMonth}
                        aria-label="Next month"
                        style={{
                          width: "36px",
                          height: "36px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "#fff",
                          border: "1.5px solid #000",
                          borderRadius: "6px",
                          fontSize: "1.15rem",
                          fontWeight: 800,
                          cursor: "pointer",
                          flexShrink: 0,
                          fontFamily: "inherit",
                          transition: "all 0.15s ease",
                        }}
                      >
                        →
                      </button>
                    </div>

                    {/* Requirements 1 & 3: Rectangular Calendar with Exact Days and Monday-Start Alignment */}
                    {(() => {
                      const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
                      const startOffset = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7;
                      const totalCells = startOffset + daysInMonth;
                      const trailingOffset = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);

                      return (
                        <div style={{ border: "2px solid #000", borderRadius: "0px", overflow: "hidden", background: "#fff" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", borderBottom: "2px solid #000", textAlign: "center", fontSize: "0.72rem", fontWeight: 800, background: "#fff", padding: "8px 0", color: "#000" }}>
                            <div>{t("booking.mon", "Mon")}</div>
                            <div>{t("booking.tue", "Tue")}</div>
                            <div>{t("booking.wed", "Wed")}</div>
                            <div>{t("booking.thu", "Thu")}</div>
                            <div>{t("booking.fri", "Fri")}</div>
                            <div>{t("booking.sat", "Sat")}</div>
                            <div>{t("booking.sun", "Sun")}</div>
                          </div>

                          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", textAlign: "center" }}>
                            {/* Empty leading cells for Monday-first alignment */}
                            {Array.from({ length: startOffset }, (_, i) => (
                              <div
                                key={`empty-start-${i}`}
                                style={{ aspectRatio: "1.1", borderRight: "1.5px solid #000", borderBottom: "1.5px solid #000", background: "#FAFAFA" }}
                              />
                            ))}

                            {/* Correct number of days for this month (Requirement 3) */}
                            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((dayNum) => {
                              const isAvailable = isDateAvailable(dayNum);
                              const isSelected = selectedDate === dayNum;
                              const dayDateFormatted = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
                              const dayBooked = getBookedGuidesForDate(dayDateFormatted);
                              const dayAvailableGuides = Math.max(0, MAX_GUIDES - dayBooked);
                              // Tooltip anchored to the cell edge in the first / last column, so it isn't cut off.
                              const column = (startOffset + dayNum - 1) % 7;
                              const tooltipPosition =
                                column === 0
                                  ? { left: 0, transform: "none" }
                                  : column === 6
                                  ? { right: 0, left: "auto", transform: "none" }
                                  : { left: "50%", transform: "translateX(-50%)" };

                              return (
                                <div
                                  key={`day-${dayNum}`}
                                  onMouseEnter={() => setHoveredDate(dayNum)}
                                  onMouseLeave={() => setHoveredDate(null)}
                                  onClick={() => {
                                    if (isAvailable) {
                                      setSelectedDate(dayNum);
                                      setDateRefusedNotice(null);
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
                                    background: isSelected
                                      ? "#000000"
                                      : isAvailable
                                      ? "#FF6B5A"
                                      : "#ffffff",
                                    color: isSelected
                                      ? "#ffffff"
                                      : isAvailable
                                      ? "#ffffff"
                                      : "#9CA3AF",
                                    cursor: isAvailable ? "pointer" : "not-allowed",
                                    transition: "all 0.15s ease",
                                  }}
                                >
                                  {dayNum}

                                  {/* Hover Tooltip (Requirement 6: Shows available tours/guides) */}
                                  {hoveredDate === dayNum && (
                                    <div
                                      style={{
                                        position: "absolute",
                                        zIndex: 50,
                                        bottom: "100%",
                                        ...tooltipPosition,
                                        marginBottom: "8px",
                                        width: "200px",
                                        padding: "8px 10px",
                                        background: "#1E1E1E",
                                        color: "#ffffff",
                                        fontSize: "0.72rem",
                                        borderRadius: "6px",
                                        boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
                                        pointerEvents: "none",
                                        textAlign: "left",
                                        lineHeight: 1.35,
                                      }}
                                    >
                                      <div style={{ fontWeight: 800, borderBottom: "1px solid #4B5563", paddingBottom: "3px", marginBottom: "3px" }}>
                                        {formatDMY(new Date(currentYear, currentMonth, dayNum))}:
                                      </div>
                                      {isAvailable ? (
                                        <div style={{ color: "#34D399", fontWeight: 700 }}>
                                          <Check size={12} strokeWidth={3} aria-hidden="true" style={{ display: "inline", verticalAlign: "-1px", marginRight: "4px" }} />
                                          {dayAvailableGuides} tour{dayAvailableGuides === 1 ? "" : "s"}/guide{dayAvailableGuides === 1 ? "" : "s"} available
                                        </div>
                                      ) : (
                                        <div style={{ color: "#F87171" }}>
                                          {statusOfDay(dayNum) === "notice"
                                            ? `Requires at least ${calendarRules.leadDays} days advance notice (earliest available: ${formatDMY(minBookingDate)})`
                                            : statusOfDay(dayNum) === "closed"
                                            ? t("booking.date_closed", "Not available on this date")
                                            : isBookableStatus(statusOfDay(dayNum)) && dayAvailableGuides <= 0
                                            ? "Fully booked (0 guides available)"
                                            : "No tours scheduled on this date"}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}

                            {/* Trailing empty cells to fill the grid neatly */}
                            {Array.from({ length: trailingOffset }, (_, i) => (
                              <div
                                key={`empty-end-${i}`}
                                style={{ aspectRatio: "1.1", borderRight: "1.5px solid #000", borderBottom: "1.5px solid #000", background: "#FAFAFA" }}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    {dateRefusedNotice && (
                      <p role="alert" style={{ textAlign: "center", fontSize: "0.8rem", fontWeight: 800, color: "#B91C1C", background: "#FEF2F2", border: "1.5px solid #B91C1C", borderRadius: "8px", padding: "8px 12px", marginTop: "12px" }}>
                        {dateRefusedNotice}
                      </p>
                    )}
                    <p style={{ textAlign: "center", fontSize: "0.75rem", fontWeight: 700, color: "#4B5563", marginTop: "12px" }}>
                      {t("booking.select_date_hint", "Select an available date (highlighted in orange) to book")}
                    </p>
                  </div>

                  {/* BOOK THIS TOUR Button revealed ONLY when a date is selected */}
                  {selectedDate !== null && (
                    <div style={{ marginTop: "20px", textAlign: "right" }}>
                      <button
                        type="button"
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
                        {isFullyBooked || isExceedingGroupLimit ? (
                          <>
                            {isFullyBooked ? t("booking.submit_inquiry", "SEND ENQUIRY BY EMAIL") : t("booking.submit_inquiry", "REQUEST LARGE GROUP QUOTE")}
                            <Mail size={15} aria-hidden="true" style={{ display: "inline", verticalAlign: "-3px", marginLeft: "8px" }} />
                          </>
                        ) : t("tours.book_this_tour", "BOOK THIS TOUR")}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        )}

          {/* STEP 2: ENTER YOUR DETAILS */}
          {step === 2 && (
            <div>
              <button
                onClick={() => setStep(1)}
                style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "none", border: "none", fontSize: "1.05rem", fontWeight: 800, color: "#000", cursor: "pointer", marginBottom: "18px", padding: 0, fontFamily: "inherit" }}
              >
                ← <span style={{ fontWeight: 800 }}>{t("booking.back_to_date", "Back to date selection")}</span>
              </button>

              <div className="booking-modal-grid" style={{ display: "grid", gridTemplateColumns: "5fr 7fr", gap: "28px", alignItems: "start" }}>
                {/* Left Side: Summary Card */}
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "0.88rem" }}>
                    <MapPin style={{ width: 18, height: 18, color: "#000", flexShrink: 0, marginTop: 2 }} />
                    <div style={{ fontSize: "0.88rem" }}>
                      <span style={{ textTransform: "uppercase", fontWeight: 800, color: "#000" }}>{t("booking.destination_label", "DESTINATION:")}</span>{" "}
                      <span style={{ fontWeight: 400, color: "#000" }}>{tour.city}</span>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "0.88rem" }}>
                    <Building2 style={{ width: 18, height: 18, color: "#000", flexShrink: 0, marginTop: 2 }} />
                    <div style={{ fontSize: "0.88rem" }}>
                      <span style={{ textTransform: "uppercase", fontWeight: 800, color: "#000" }}>{t("booking.tour_label", "TOUR:")}</span>{" "}
                      <span style={{ fontWeight: 400, color: "#000", lineHeight: 1.3 }}>{formattedTourTitle}</span>
                    </div>
                  </div>

                  <div style={{ width: "100%", height: "160px", borderRadius: "8px", border: "1.5px solid #000", overflow: "hidden", background: "#E5E7EB" }}>
                    <img src={tour.heroImage} alt={tour.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.88rem", fontWeight: 700, paddingTop: "6px", borderTop: "1px solid #D1D5DB" }}>
                    <div><span style={{ fontWeight: 800 }}>{t("booking.date_label", "Date:")}</span> <span style={{ color: "#374151", fontWeight: 400 }}>{formattedSelectedDate}</span></div>
                    <div>
                      <span style={{ fontWeight: 800 }}>{t("booking.schedule_label", "Schedule:")}</span>{" "}
                      <span style={{ color: "#374151", fontWeight: 800 }}>
                        {preferredSchedule === "morning" ? t("booking.schedule_morning", "Morning") : t("booking.schedule_afternoon", "Afternoon")} ({startingTime})
                      </span>
                    </div>
                    <div>
                      <span style={{ fontWeight: 800 }}>{t("booking.availability_label", "Availability:")}</span>{" "}
                      <span style={{ color: availableGuides > 0 ? "#059669" : "#DC2626", fontWeight: 800 }}>
                        {availableGuides === 2
                          ? t("booking.avail_2", "2 tours/guides available")
                          : availableGuides === 1
                            ? t("booking.avail_1", "1 tour/guide available (Last spot!)")
                            : t("booking.fully_booked", "Fully booked (0 tours/guides available)")}
                      </span>
                    </div>
                    <div><span style={{ fontWeight: 800 }}>{t("booking.num_people", "Number of people:")}</span> <span style={{ color: "#374151", fontWeight: 800 }}>{numPeople}</span></div>
                    <div><span style={{ fontWeight: 800 }}>{t("booking.tour_length", "Tour length:")}</span> <span style={{ color: "#374151", fontWeight: 800 }}>{selectedPackage === "4h" ? "4 Hours" : "8 Hours"}</span></div>
                    {vatRate > 0 ? (
                      <div style={{ borderTop: "1px dashed #D1D5DB", paddingTop: "6px", marginTop: "4px", display: "flex", flexDirection: "column", gap: "4px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span style={{ fontWeight: 800 }}>{t("booking.base_price", "Base price:")}</span>
                          <span style={{ color: "#374151", fontWeight: 800 }}>{basePrice} €</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span style={{ fontWeight: 800 }}>VAT ({vatRate}%):</span>
                          <span style={{ color: "#374151", fontWeight: 800 }}>{vatAmount.toFixed(2).replace(".", ",")} €</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #000", paddingTop: "4px", marginTop: "2px" }}>
                          <span style={{ fontWeight: 900, color: "#000" }}>{t("booking.total_pre_fees", "Total (pre-fees):")}</span>
                          <span style={{ color: "#000", fontWeight: 900 }}>{totalPriceBeforeFees.toFixed(2).replace(".", ",")} €</span>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px dashed #D1D5DB", paddingTop: "6px", marginTop: "4px" }}>
                        <span style={{ fontWeight: 800 }}>{t("booking.price", "Price:")}</span>
                        <span style={{ color: "#374151", fontWeight: 800 }}>{basePrice} €</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Side: Booking Details Form Container */}
                <div style={{ background: "#383838", color: "#fff", padding: "26px 30px", borderRadius: "12px", border: "2px solid #000", boxShadow: "0 20px 40px rgba(0,0,0,0.2)" }}>
                  <form onSubmit={handleStep2Submit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 900, letterSpacing: "0.1em", textAlign: "center", textTransform: "uppercase", borderBottom: "1px solid #4B5563", paddingBottom: "10px" }}>
                      {t("booking.step2_title", "Customer Information")}
                    </h3>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", marginBottom: "4px" }}>{t("booking.first_name", "First name")}</label>
                        <input
                          type="text"
                          required
                          autoComplete="given-name"
                          value={firstName}
                          maxLength={120}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="John"
                          style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1px solid #000", outline: "none", fontSize: "0.85rem", boxSizing: "border-box" }}
                        />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", marginBottom: "4px" }}>{t("booking.last_name", "Last name")}</label>
                        <input
                          type="text"
                          required
                          autoComplete="family-name"
                          value={lastName}
                          maxLength={120}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="Smith"
                          style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1px solid #000", outline: "none", fontSize: "0.85rem", boxSizing: "border-box" }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", marginBottom: "4px" }}>{t("booking.phone_number", "Phone number")}</label>
                      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", background: "#fff", borderRadius: "9999px", border: "1px solid #000", padding: "0 10px" }}>
                          <div style={{ position: "relative", minWidth: "104px", color: "#000" }}>
                            <CountrySelect
                              variant="dial"
                              value={phoneCountryCode}
                              onChange={(c) => {
                                setPhoneCountryCode(c?.code ?? "");
                                setCountryCode(c?.dial ?? "");
                              }}
                              ariaLabel={t("form.label.phone_country", "Country calling code")}
                            />
                          </div>
                        </div>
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
                      <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", marginBottom: "4px" }}>{t("booking.email_address", "Email address")}</label>
                      <input
                        type="email"
                        required
                        value={email}
                        maxLength={254}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="john.smith@example.com"
                        style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1px solid #000", outline: "none", fontSize: "0.85rem", boxSizing: "border-box" }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px" }}>{t("booking.country", "Country")} *</label>
                      <div style={{ position: "relative", background: "#fff", color: "#000", border: "1px solid #000", borderRadius: "9999px" }}>
                        <CountrySelect
                          required
                          value={customerCountry}
                          onChange={(c, value) => {
                            setCustomerCountry(value);
                            if (c && !phoneCountryCode) {
                              setPhoneCountryCode(c.code);
                              setCountryCode(c.dial);
                            }
                          }}
                          ariaLabel={t("booking.country", "Country")}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", marginBottom: "4px" }}>{t("booking.additional_comments", "Additional comments for the guide")}</label>
                      <textarea
                        rows={3}
                        value={comments}
                        maxLength={4000}
                        onChange={(e) => setComments(e.target.value)}
                        placeholder={t("booking.comments_placeholder", "Any special requests or pickup notes...")}
                        style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "10px 16px", borderRadius: "14px", border: "1px solid #000", outline: "none", fontSize: "0.85rem", resize: "none", boxSizing: "border-box" }}
                      />
                    </div>

                    <div style={{ paddingTop: "6px", textAlign: "center" }}>
                      <button
                        type="submit"
                        style={{ background: "#FF6B5A", color: "#000", fontFamily: "inherit", fontWeight: 900, fontSize: "1.2rem", textTransform: "uppercase", letterSpacing: "0.08em", padding: "14px 42px", borderRadius: "10px", border: "1px solid #FF6B5A", cursor: "pointer", boxShadow: "0 4px 14px rgba(255,107,90,0.3)" }}
                      >
                        {t("booking.review_checkout", "REVIEW AND CHECKOUT")}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: REVIEW & {t("booking.payment_method", "PAYMENT METHOD")} */}
          {step === 3 && (
            <div>
              {subStep3 === "method" && (
                <div>
                  <button
                    onClick={() => setStep(2)}
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "none", border: "none", fontSize: "1.05rem", fontWeight: 800, color: "#000", cursor: "pointer", marginBottom: "18px", padding: 0, fontFamily: "inherit" }}
                  >
                    ← <span style={{ fontWeight: 800 }}>{t("booking.back_to_details", "Back to details")}</span>
                  </button>

                  <div className="booking-modal-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "28px", alignItems: "start" }}>
                    {/* Left Dark Card: Payment Method Selection */}
                    <div style={{ background: "#383838", color: "#fff", padding: "26px 30px", borderRadius: "12px", border: "2px solid #000", boxShadow: "0 20px 40px rgba(0,0,0,0.2)" }}>
                      <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 900, letterSpacing: "0.1em", textAlign: "center", textTransform: "uppercase", borderBottom: "1px solid #4B5563", paddingBottom: "10px", marginBottom: "18px" }}>
                        {t("booking.payment_method", "PAYMENT METHOD")}
                      </h3>

                      <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontWeight: 700 }}>
                        {availableMethods.length === 0 && (
                          <div role="alert" style={{ padding: "12px 14px", borderRadius: "8px", border: "1px solid #FF6B5A", color: "#FF6B5A", fontSize: "0.85rem" }}>
                            {t("booking.no_payment_methods", "Online payment isn't available right now. Please contact us to complete this booking.")}
                          </div>
                        )}
                        {methodEnabled("openbank") && (
                        <div
                          onClick={() => { setPaymentMethod("openbank"); setBankTransferMode("instant"); }}
                          style={{
                            display: "flex", alignItems: "center", gap: "12px", padding: "12px 14px", borderRadius: "8px", border: "1px solid #4B5563", cursor: "pointer",
                            background: paymentMethod === "openbank" ? "#ffffff" : "#2d2d2d",
                            color: paymentMethod === "openbank" ? "#000000" : "#ffffff",
                            transition: "all 0.15s ease"
                          }}
                        >
                          <div style={{ width: 18, height: 18, borderRadius: "50%", border: "2px solid #000", display: "flex", alignItems: "center", justifyContent: "center", background: paymentMethod === "openbank" ? "#FF6B5A" : "#fff" }}>
                            {paymentMethod === "openbank" && <Check style={{ width: 12, height: 12, color: "#000" }} />}
                          </div>
                          <div>
                            <div style={{ fontSize: "0.88rem" }}>{t("booking.pay_openbank", "Pay by instant transfer")}</div>
                            <div style={{ fontSize: "0.72rem", color: paymentMethod === "openbank" ? "#4B5563" : "#9CA3AF", fontWeight: 400 }}>{t("booking.openbank_desc", "Global Payments Open Banking")}</div>
                          </div>
                        </div>
                        )}

                        {methodEnabled("bank") && (
                        <div
                          onClick={() => { setPaymentMethod("bank"); setBankTransferMode("manual"); }}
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
                          <div>
                            <div style={{ fontSize: "0.88rem" }}>{t("booking.pay_bank", "Manual bank wire transfer")}</div>
                            <div style={{ fontSize: "0.72rem", color: paymentMethod === "bank" ? "#4B5563" : "#9CA3AF", fontWeight: 400 }}>{t("booking.bank_desc", "Direct transfer to our bank account")}</div>
                          </div>
                        </div>
                        )}

                        {methodEnabled("card") && (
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
                          <span>{t("booking.pay_card", "Credit / Debit card (+2.2% fee)")}</span>
                        </div>
                        )}

                        {methodEnabled("paypal") && (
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
                          <span>{t("booking.pay_paypal", "PayPal")}</span>
                        </div>
                        )}
                      </div>
                    </div>

                    {/* Right Side: Pricing Calculation Breakdown & Action Button */}
                    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%", gap: "20px" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px", textAlign: "right", fontWeight: 700 }}>
                        {vatRate > 0 ? (
                          <>
                            <div>
                              <div style={{ display: "inline-block", background: "#fff", color: "#000", border: "2px solid #000", padding: "6px 22px", borderRadius: "9999px", fontSize: "1.05rem", marginBottom: "3px" }}>
                                {basePrice} €
                              </div>
                              <div style={{ fontSize: "0.72rem", textTransform: "uppercase", color: "#4B5563", fontWeight: 700 }}>{t("booking.base_price", "BASE PRICE")}</div>
                            </div>

                            <div>
                              <div style={{ display: "inline-block", background: "#fff", color: "#000", border: "2px solid #000", padding: "6px 22px", borderRadius: "9999px", fontSize: "1.05rem", marginBottom: "3px" }}>
                                {vatAmount.toFixed(2).replace(".", ",")} €
                              </div>
                              <div style={{ fontSize: "0.72rem", textTransform: "uppercase", color: "#4B5563", fontWeight: 700 }}>VAT ({vatRate}%)</div>
                            </div>

                            <div>
                              <div style={{ display: "inline-block", background: "#F3F4F6", color: "#000", border: "2px solid #000", padding: "6px 22px", borderRadius: "9999px", fontSize: "1.05rem", fontWeight: 800, marginBottom: "3px" }}>
                                {totalPriceBeforeFees.toFixed(2).replace(".", ",")} €
                              </div>
                              <div style={{ fontSize: "0.72rem", textTransform: "uppercase", color: "#1F2937", fontWeight: 800 }}>{t("booking.total_before_card_commissions", "TOTAL (BEFORE CARD COMMISSIONS)")}</div>
                            </div>
                          </>
                        ) : (
                          <div>
                            <div style={{ display: "inline-block", background: "#fff", color: "#000", border: "2px solid #000", padding: "8px 24px", borderRadius: "9999px", fontSize: "1.1rem", marginBottom: "4px" }}>
                              {basePrice} €
                            </div>
                            <div style={{ fontSize: "0.72rem", textTransform: "uppercase", color: "#4B5563", fontWeight: 700 }}>{t("booking.subtotal", "SUBTOTAL")}</div>
                          </div>
                        )}

                        {paymentMethod === "card" && (
                          <div>
                            <div style={{ display: "inline-block", background: "#fff", color: "#000", border: "2px solid #000", padding: "6px 22px", borderRadius: "9999px", fontSize: "1.05rem", marginBottom: "3px" }}>
                              {processingFee.toFixed(2).replace(".", ",")} €
                            </div>
                            <div style={{ fontSize: "0.72rem", textTransform: "uppercase", color: "#4B5563", fontWeight: 700 }}>{t("booking.card_fee", "CARD PROCESSING FEE (+2.2%)")}</div>
                          </div>
                        )}

                        <div>
                          <div style={{ display: "inline-block", background: "#fff", color: "#000", border: "2px solid #000", padding: "8px 24px", borderRadius: "9999px", fontSize: "1.25rem", fontWeight: 900, marginBottom: "4px" }}>
                            {totalPrice.toFixed(2).replace(".", ",")} €
                          </div>
                          <div style={{ fontSize: "0.72rem", textTransform: "uppercase", color: "#4B5563", fontWeight: 700 }}>{t("booking.total_amount_due", "TOTAL AMOUNT DUE")}</div>
                        </div>
                      </div>

                      <div style={{ paddingTop: "12px", textAlign: "right" }}>
                        <button
                          onClick={handleProceedToPaymentMethod}
                          disabled={!methodAvailable}
                          style={{ background: "#FF6B5A", color: "#000", fontFamily: "inherit", fontWeight: 900, fontSize: "1.2rem", textTransform: "uppercase", letterSpacing: "0.08em", padding: "14px 42px", borderRadius: "10px", border: "1px solid #FF6B5A", cursor: methodAvailable ? "pointer" : "not-allowed", opacity: methodAvailable ? 1 : 0.5, boxShadow: "0 4px 14px rgba(255,107,90,0.3)" }}
                        >
                          {t("booking.proceed_payment", "PROCEED TO PAYMENT")}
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
                    ← <span style={{ fontWeight: 800 }}>{t("booking.back_to_payment", "Back to payment method")}</span>
                  </button>

                  <div className="booking-modal-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "28px", alignItems: "start" }}>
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
                          {t("booking.billing_info_title", "Please enter your information for billing purposes")}
                        </h4>

                        {renderBillingAddressFields()}

                        <div>
                          <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px", color: "#374151" }}>
                            {t("booking.vat_company", "VAT number if paying as a company")}
                          </label>
                          <input
                            type="text"
                            value={vatNumber}
                            maxLength={60}
                            onChange={(e) => setVatNumber(e.target.value)}
                            placeholder="ESB12345678"
                            style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1.5px solid #9CA3AF", outline: "none", fontSize: "0.9rem", boxSizing: "border-box" }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px", color: "#374151" }}>
                            {t("booking.passport_individual", "Passport number if paying as an individual")}
                          </label>
                          <input
                            type="text"
                            value={passportNumber}
                            maxLength={40}
                            onChange={(e) => setPassportNumber(e.target.value)}
                            placeholder="A12345678"
                            style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1.5px solid #9CA3AF", outline: "none", fontSize: "0.9rem", boxSizing: "border-box" }}
                          />
                        </div>
                        {renderConsents()}
                      </div>

                      <div style={{ textAlign: "right", paddingTop: "12px", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "14px" }}>
                        <span style={{ fontSize: "0.9rem", textTransform: "uppercase", fontWeight: 800, color: "#1F2937", letterSpacing: "0.05em" }}>{t("booking.total", "TOTAL")}</span>
                        <span style={{ background: "#fff", color: "#000", border: "2px solid #000", fontWeight: 900, fontSize: "1.35rem", padding: "10px 28px", borderRadius: "9999px", display: "inline-block", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
                          {totalPrice.toFixed(2).replace(".", ",")} €
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SubStep 3B-2: Bank Transfer View (Instant vs Manual) */}
              {subStep3 === "bank_info" && (
                <div>
                  <button
                    onClick={() => setSubStep3("method")}
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "none", border: "none", fontSize: "1.05rem", fontWeight: 800, color: "#000", cursor: "pointer", marginBottom: "18px", padding: 0, fontFamily: "inherit" }}
                  >
                    ← <span style={{ fontWeight: 800 }}>{t("booking.back_to_payment", "Back to payment method")}</span>
                  </button>

                  {/* Mode Selector Tabs */}
                  <div style={{ display: "flex", gap: "10px", marginBottom: "18px" }}>
                    {methodEnabled("openbank") && (
                    <button
                      type="button"
                      onClick={() => { setBankTransferMode("instant"); setPaymentMethod("openbank"); }}
                      style={{
                        flex: 1, padding: "10px 16px", borderRadius: "8px", border: "2px solid #000", fontWeight: 800, fontSize: "0.88rem", textTransform: "uppercase", cursor: "pointer",
                        background: bankTransferMode === "instant" ? "#FF6B5A" : "#fff",
                        color: "#000",
                        boxShadow: bankTransferMode === "instant" ? "2px 2px 0 0 #000" : "none",
                      }}
                    >
                      <Zap size={15} aria-hidden="true" style={{ display: "inline", verticalAlign: "-3px", marginRight: "6px" }} />
                      {t("booking.pay_instant_btn", "Pay by Instant Transfer (Global Payments)")}
                    </button>
                    )}
                    {methodEnabled("bank") && (
                    <button
                      type="button"
                      onClick={() => { setBankTransferMode("manual"); setPaymentMethod("bank"); }}
                      style={{
                        flex: 1, padding: "10px 16px", borderRadius: "8px", border: "2px solid #000", fontWeight: 800, fontSize: "0.88rem", textTransform: "uppercase", cursor: "pointer",
                        background: bankTransferMode === "manual" ? "#FF6B5A" : "#fff",
                        color: "#000",
                        boxShadow: bankTransferMode === "manual" ? "2px 2px 0 0 #000" : "none",
                      }}
                    >
                      <Landmark size={15} aria-hidden="true" style={{ display: "inline", verticalAlign: "-3px", marginRight: "6px" }} />
                      {t("booking.manual_bank_btn", "Manual Bank Wire")}
                    </button>
                    )}
                  </div>

                  <div className="booking-modal-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "28px", alignItems: "start" }}>
                    {/* Left Dark Card: Bank Transfer Details */}
                    <div style={{ background: "#383838", color: "#fff", padding: "26px 30px", borderRadius: "12px", border: "2px solid #000", boxShadow: "0 20px 40px rgba(0,0,0,0.2)", display: "flex", flexDirection: "column", gap: "14px" }}>
                      {bankTransferMode === "instant" ? (
                        <div>
                          <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 900, letterSpacing: "0.1em", textAlign: "center", textTransform: "uppercase", borderBottom: "1px solid #4B5563", paddingBottom: "8px" }}>
                            {t("booking.instant_bank_title", "INSTANT BANK TRANSFER")}
                          </h3>
                          <p style={{ fontSize: "0.8rem", textAlign: "center", color: "#D1D5DB", marginTop: "8px", marginBottom: "14px" }}>
                            {t("booking.instant_bank_desc", "Authorise payment directly from your bank account via Global Payments Open Banking. Instant, secure, and automatically verified.")}
                          </p>
                          <div style={{ padding: "12px", background: "#2d2d2d", borderRadius: "8px", border: "1px solid #4B5563", fontSize: "0.78rem", color: "#9CA3AF" }}>
                            {[
                              t("booking.instant_bank_bullet1", "Secure redirect to your online bank app/site"),
                              t("booking.instant_bank_bullet2", "Instant confirmation without manual wire delays"),
                              t("booking.instant_bank_bullet3", "No additional card processing fees"),
                            ].map((line) => (
                              <div key={line} style={{ display: "flex", alignItems: "flex-start", gap: "6px" }}>
                                <Check size={13} strokeWidth={3} aria-hidden="true" style={{ flexShrink: 0, marginTop: "2px" }} />
                                <span>{line}</span>
                              </div>
                            ))}
                          </div>

                          <div style={{ paddingTop: "18px", textAlign: "center" }}>
                            <button
                              onClick={handleOpenbankSubmit}
                              disabled={isSubmitting || bankRedirecting}
                              style={{ background: "#FF6B5A", color: "#000", fontFamily: "inherit", fontWeight: 900, fontSize: "1.1rem", textTransform: "uppercase", letterSpacing: "0.08em", padding: "14px 32px", borderRadius: "10px", border: "1px solid #FF6B5A", cursor: "pointer", boxShadow: "0 4px 14px rgba(255,107,90,0.3)", opacity: (isSubmitting || bankRedirecting) ? 0.5 : 1 }}
                            >
                              {bankRedirecting ? t("booking.redirecting_to_bank", "REDIRECTING TO BANK...") : isSubmitting ? t("booking.processing_btn", "PROCESSING...") : t("booking.pay_instant_action", "PAY BY INSTANT TRANSFER")}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 900, letterSpacing: "0.1em", textAlign: "center", textTransform: "uppercase", borderBottom: "1px solid #4B5563", paddingBottom: "8px" }}>
                            {t("booking.bank_info_title", "BANK ACCOUNT INFORMATION")}
                          </h3>
                          <p style={{ fontSize: "0.75rem", textAlign: "center", color: "#D1D5DB", marginTop: "6px", marginBottom: "14px" }}>
                            {t("booking.bank_receipt_notice", "Your booking will be confirmed upon receipt of payment")}
                          </p>

                          {/* Bank details come only from Admin → Payments → Payment methods —
                              never a hardcoded fallback account. */}
                          <div style={{ display: "flex", flexDirection: "column", gap: "5px", fontSize: "0.75rem", borderTop: "1px solid #4B5563", borderBottom: "1px solid #4B5563", padding: "10px 0", lineHeight: 1.4 }}>
                            {paymentSettings?.bank_details_configured ? (
                              <>
                                {paymentSettings.bank_name && (
                                  <div><span style={{ fontWeight: 700 }}>{t("booking.bank_label", "Bank:")}</span> {paymentSettings.bank_name}</div>
                                )}
                                <div><span style={{ fontWeight: 700 }}>{t("booking.holder_name", "Holder's name:")}</span> {paymentSettings.bank_account_holder}</div>
                                <div style={{ wordBreak: "break-all" }}><span style={{ fontWeight: 700 }}>{t("booking.iban", "IBAN:")}</span> {paymentSettings.bank_iban}</div>
                                {paymentSettings.bank_swift && (
                                  <div><span style={{ fontWeight: 700 }}>{t("booking.swift", "BIC (SWIFT):")}</span> {paymentSettings.bank_swift}</div>
                                )}
                                {paymentSettings.bank_transfer_instructions && (
                                  <div style={{ whiteSpace: "pre-line", paddingTop: "4px" }}>{paymentSettings.bank_transfer_instructions}</div>
                                )}
                                <div style={{ fontStyle: "italic", color: "#FF6B5A", paddingTop: "4px" }}>{t("booking.no_bank_expenses", "DO NOT CHARGE BANK TRANSFER EXPENSES")}</div>
                              </>
                            ) : (
                              <div style={{ fontWeight: 700 }}>{t("booking.bank_details_by_email", "Our team will send you the bank transfer details by email.")}</div>
                            )}
                          </div>

                          <div style={{ paddingTop: "10px", textAlign: "center" }}>
                            <button
                              onClick={handleFinalizeBooking}
                              disabled={isSubmitting}
                              style={{ background: "#FF6B5A", color: "#000", fontFamily: "inherit", fontWeight: 900, fontSize: "1.1rem", textTransform: "uppercase", letterSpacing: "0.08em", padding: "14px 32px", borderRadius: "10px", border: "1px solid #FF6B5A", cursor: "pointer", boxShadow: "0 4px 14px rgba(255,107,90,0.3)", opacity: isSubmitting ? 0.5 : 1 }}
                            >
                              {isSubmitting ? t("booking.processing_btn", "PROCESSING...") : t("booking.confirm_manual_wire", "CONFIRM BOOKING (MANUAL WIRE)")}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right Panel: Billing Information */}
                    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%", gap: "14px" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        <h4 style={{ margin: 0, fontSize: "0.92rem", fontWeight: 800, color: "#1F2937", textTransform: "uppercase" }}>
                          {t("booking.billing_info_title", "Please enter your information for billing purposes")}
                        </h4>

                        {renderBillingAddressFields()}

                        <div>
                          <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px", color: "#374151" }}>
                            {t("booking.vat_company", "VAT number if paying as a company")}
                          </label>
                          <input
                            type="text"
                            value={vatNumber}
                            maxLength={60}
                            onChange={(e) => setVatNumber(e.target.value)}
                            placeholder="ESB12345678"
                            style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1.5px solid #9CA3AF", outline: "none", fontSize: "0.9rem", boxSizing: "border-box" }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "4px", color: "#374151" }}>
                            {t("booking.passport_individual", "Passport number if paying as an individual")}
                          </label>
                          <input
                            type="text"
                            value={passportNumber}
                            maxLength={40}
                            onChange={(e) => setPassportNumber(e.target.value)}
                            placeholder="A12345678"
                            style={{ width: "100%", background: "#fff", color: "#000", fontFamily: "inherit", fontWeight: 700, padding: "9px 16px", borderRadius: "9999px", border: "1.5px solid #9CA3AF", outline: "none", fontSize: "0.9rem", boxSizing: "border-box" }}
                          />
                        </div>
                        {renderConsents()}
                      </div>

                      <div style={{ textAlign: "right", paddingTop: "12px", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "14px" }}>
                        <span style={{ fontSize: "0.9rem", textTransform: "uppercase", fontWeight: 800, color: "#1F2937", letterSpacing: "0.05em" }}>{t("booking.total", "TOTAL")}</span>
                        <span style={{ background: "#fff", color: "#000", border: "2px solid #000", fontWeight: 900, fontSize: "1.35rem", padding: "10px 28px", borderRadius: "9999px", display: "inline-block", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
                          {totalPrice.toFixed(2).replace(".", ",")} €
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SubStep 3C: Live Open Banking Status View */}
              {subStep3 === "bank_status" && bankBookingId && (
                <div>
                  <button
                    onClick={() => setSubStep3("bank_info")}
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "none", border: "none", fontSize: "1.05rem", fontWeight: 800, color: "#000", cursor: "pointer", marginBottom: "18px", padding: 0, fontFamily: "inherit" }}
                  >
                    ← <span style={{ fontWeight: 800 }}>{t("booking.back_to_payment", "Back to payment")}</span>
                  </button>
                  <TourBankPaymentStatus bookingId={bankBookingId} onPaid={() => setStep(4)} />
                </div>
              )}
            </div>
          )}

          {/* STEP 4: CONFIRMATION SCREEN */}
          {step === 4 && (
            <div style={{ padding: "12px 0", maxWidth: "680px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "20px", color: "#000" }}>
              <div style={{ background: "#fff", padding: "26px 30px", borderRadius: "12px", border: "2px solid #000", boxShadow: "0 10px 30px rgba(0,0,0,0.1)", display: "flex", flexDirection: "column", gap: "14px" }}>
                <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.1em", borderBottom: "2px solid #000", paddingBottom: "8px" }}>
                  {t("booking.confirm_title", "Booking Confirmed!")}
                </h3>

                <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.88rem", lineHeight: 1.45 }}>
                  <div>
                    <span style={{ fontWeight: 700 }}>{t("booking.booking_id", "Booking ID:")}</span>{" "}
                    <span style={{ fontWeight: 900, fontSize: "1.05rem", color: "#FF6B5A" }}>{bookingId}</span>
                  </div>

                  <div>
                    <span style={{ fontWeight: 700 }}>{t("booking.email_confirmation", "Email Confirmation:")}</span> {t("booking.email_confirm_text", "A confirmation email with your detailed itinerary and receipt has been sent to email address:")} <span style={{ textDecoration: "underline", fontWeight: 700 }}>{email || "j.smith@email.com"}</span>
                  </div>

                  <div>
                    <span style={{ fontWeight: 700 }}>{t("booking.tour_label", "Tour:")}</span> {formattedTourTitle}
                  </div>

                  <div>
                    <span style={{ fontWeight: 700 }}>{t("booking.date_schedule", "Date & Schedule:")}</span>{" "}
                    {formattedSelectedDate} ({preferredSchedule === "morning" ? t("booking.schedule_morning", "Morning") : t("booking.schedule_afternoon", "Afternoon")} {t("booking.at_time", "at")} {startingTime})
                  </div>

                  <div>
                    <span style={{ fontWeight: 700 }}>{t("booking.duration", "Duration:")}</span> {selectedPackage === "4h" ? t("booking.duration_4h", "4 Hours") : t("booking.duration_8h", "8 Hours")}
                  </div>

                  <div>
                    <span style={{ fontWeight: 700 }}>{t("booking.people", "People:")}</span> {numPeople}
                  </div>

                  {vatRate > 0 && (
                    <div>
                      <span style={{ fontWeight: 700 }}>{t("booking.vat_label", "VAT")} ({vatRate}% {t("booking.vat_included", "included")}):</span> €{vatAmount.toFixed(2).replace(".", ",")}
                    </div>
                  )}

                  <div>
                    <span style={{ fontWeight: 700 }}>{t("booking.paid_via", "Paid via:")}</span>{" "}
                    {paymentMethod === "bank" ? t("booking.paid_via_bank", "Bank Transfer") : paymentMethod === "card" ? t("booking.paid_via_card", "Credit/Debit Card (via PayPal)") : "PayPal"}
                  </div>

                  <div>
                    <span style={{ fontWeight: 700 }}>{t("booking.total_paid", "Total Amount Paid:")}</span> €{totalPrice.toFixed(2).replace(".", ",")}
                  </div>

                  <p style={{ paddingTop: "6px", fontSize: "0.75rem", color: "#4B5563", fontWeight: 700, fontStyle: "italic", margin: 0 }}>
                    {t("booking.confirm_contact_shortly", "We will contact you shortly by email to confirm all the details.")}
                  </p>
                </div>
              </div>

              <div style={{ textAlign: "center", paddingTop: "8px" }}>
                <h2 style={{ margin: 0, fontSize: "1.4rem", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.12em", color: "#000" }}>
                  {t("booking.thank_you_title", "THANK YOU FOR YOUR BOOKING!")}
                </h2>
                <button
                  onClick={onClose}
                  style={{ marginTop: "16px", background: "#FF6B5A", color: "#000", fontFamily: "inherit", fontWeight: 900, fontSize: "0.95rem", textTransform: "uppercase", letterSpacing: "0.08em", padding: "12px 32px", borderRadius: "10px", border: "1px solid #FF6B5A", cursor: "pointer", boxShadow: "0 4px 10px rgba(255,107,90,0.25)" }}
                >
                  {t("booking.close", "Close")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
