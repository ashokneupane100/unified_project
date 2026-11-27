"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import {
  Wrench,
  Droplets,
  Zap,
  Wind,
  Paintbrush,
  Hammer,
  Sparkles,
  Sun,
  CheckCircle2,
  Clock,
  Star,
  Phone,
  ShieldCheck,
  CreditCard,
} from "lucide-react";
import { formatNpr } from "@onlinehome/i18n";
import type {
  LocationDto,
  PaymentInitiateResponseDto,
  PreferredSlot,
  ServiceBookingDto,
  ServiceCategoryDto,
} from "@onlinehome/schemas";
import { useAuth } from "@/contexts/AuthContext";
import { useLocale } from "@/contexts/LocaleContext";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  droplets: Droplets,
  zap: Zap,
  wind: Wind,
  paintbrush: Paintbrush,
  hammer: Hammer,
  sparkles: Sparkles,
  sun: Sun,
  wrench: Wrench,
};

const SLOTS: PreferredSlot[] = [
  "MORNING_8_11",
  "MIDDAY_11_14",
  "AFTERNOON_14_17",
  "EVENING_17_20",
];

const STATUS_BADGE: Record<string, string> = {
  REQUESTED: "bg-amber-100 text-amber-800 border-amber-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  ASSIGNED: "bg-indigo-100 text-indigo-800 border-indigo-200",
  IN_PROGRESS: "bg-purple-100 text-purple-800 border-purple-200",
  COMPLETED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-rose-100 text-rose-800 border-rose-200",
};

const SERVICE_DRAFT_KEY = "oh_draft_service_booking";

export default function HomeMaintenancePage() {
  const { user, profile, requireAuth } = useAuth();
  const { locale, dict } = useLocale();
  const resumedDraftRef = useRef(false);

  const [categories, setCategories] = useState<ServiceCategoryDto[]>([]);
  const [locations, setLocations] = useState<LocationDto[]>([]);
  const [myBookings, setMyBookings] = useState<ServiceBookingDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [locationId, setLocationId] = useState<string>("");
  const [addressEn, setAddressEn] = useState("");
  const [landmark, setLandmark] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [issueTitleEn, setIssueTitleEn] = useState("");
  const [issueDescriptionEn, setIssueDescriptionEn] = useState("");
  const [preferredDate, setPreferredDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().slice(0, 10);
  });
  const [preferredSlot, setPreferredSlot] = useState<PreferredSlot>("MORNING_8_11");
  const [paymentPreference, setPaymentPreference] = useState<"PAY_NOW" | "PAY_ON_VISIT">("PAY_ON_VISIT");

  // Active Payment Modal state
  const [activePaymentBooking, setActivePaymentBooking] = useState<ServiceBookingDto | null>(null);
  const [paymentSession, setPaymentSession] = useState<PaymentInitiateResponseDto | null>(null);
  const [manualTxRef, setManualTxRef] = useState("");
  const [manualSender, setManualSender] = useState("");

  // Review state
  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    if (profile?.full_name && !contactName) setContactName(profile.full_name);
  }, [profile?.full_name, contactName]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, locRes] = await Promise.all([
        fetch(`/api/v1/maintenance/categories?lang=${locale}`),
        fetch(`/api/v1/locations?lang=${locale}`),
      ]);
      const catJson = await catRes.json();
      const locJson = await locRes.json();
      if (catJson.ok && Array.isArray(catJson.data)) {
        setCategories(catJson.data);
        if (!selectedCategoryId && catJson.data[0]) {
          setSelectedCategoryId(catJson.data[0].id);
        }
      }
      if (locJson.ok && Array.isArray(locJson.data)) {
        setLocations(locJson.data);
      }

      if (user) {
        const bRes = await fetch(`/api/v1/maintenance/bookings/mine?lang=${locale}`, {
          credentials: "include",
        });
        const bJson = await bRes.json();
        if (bJson.ok && Array.isArray(bJson.data)) {
          setMyBookings(bJson.data);
        }
      }
    } catch {
      toast.error(dict.errors.INTERNAL_ERROR);
    } finally {
      setLoading(false);
    }
  }, [dict.errors.INTERNAL_ERROR, locale, selectedCategoryId, user]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const submitBookingPayload = useCallback(
    async (payload: {
      categoryId: number;
      locationId: number | null;
      addressEn: string;
      landmark: string;
      contactName: string;
      contactPhone: string;
      issueTitleEn: string;
      issueDescriptionEn: string;
      preferredDate: string;
      preferredSlot: PreferredSlot;
      paymentPreference: "PAY_NOW" | "PAY_ON_VISIT";
    }) => {
      setSubmitting(true);
      try {
        const res = await fetch(`/api/v1/maintenance/bookings?lang=${locale}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok || !json.ok) {
          toast.error(json.error?.message || dict.errors.VALIDATION_ERROR);
          return;
        }

        try {
          sessionStorage.removeItem(SERVICE_DRAFT_KEY);
        } catch {}

        const booking = json.data as ServiceBookingDto;
        toast.success(`Booking ${booking.bookingCode} created!`);
        setIssueTitleEn("");
        setIssueDescriptionEn("");
        await loadData();

        if (payload.paymentPreference === "PAY_NOW") {
          setActivePaymentBooking(booking);
          setPaymentSession(null);
        }
      } catch {
        toast.error(dict.errors.INTERNAL_ERROR);
      } finally {
        setSubmitting(false);
      }
    },
    [dict.errors.INTERNAL_ERROR, dict.errors.VALIDATION_ERROR, loadData, locale],
  );

  // Auto-submit saved maintenance draft after Google/Facebook OAuth redirect
  useEffect(() => {
    if (!user || resumedDraftRef.current) return;
    try {
      const raw = sessionStorage.getItem(SERVICE_DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (draft?.categoryId && draft?.addressEn && draft?.issueTitleEn) {
        resumedDraftRef.current = true;
        void submitBookingPayload(draft);
      }
    } catch {}
  }, [user, submitBookingPayload]);

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategoryId) {
      toast.error("Please select a service category.");
      return;
    }

    const payload = {
      categoryId: selectedCategoryId,
      locationId: locationId ? Number(locationId) : null,
      addressEn,
      landmark,
      contactName,
      contactPhone,
      issueTitleEn,
      issueDescriptionEn,
      preferredDate,
      preferredSlot,
      paymentPreference,
    };

    if (!user) {
      try {
        sessionStorage.setItem(SERVICE_DRAFT_KEY, JSON.stringify(payload));
      } catch {}
      requireAuth({
        hasDraft: true,
        onAuthenticated: async () => {
          await submitBookingPayload(payload);
        },
      });
      return;
    }

    await submitBookingPayload(payload);
  };

  const startGatewayPayment = async (
    booking: ServiceBookingDto,
    provider: "ESEWA" | "KHALTI" | "MANUAL_QR_ESEWA" | "MANUAL_QR_BANK",
  ) => {
    try {
      const res = await fetch("/api/v1/payments/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          vertical: "MAINTENANCE",
          purpose: "MAINTENANCE_INSPECTION_FEE",
          referenceType: "service_booking",
          referenceId: booking.id,
          provider,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        toast.error(json.error?.message || "Payment initiation failed.");
        return;
      }

      const data = json.data as PaymentInitiateResponseDto;
      setPaymentSession(data);

      if (data.checkoutType === "ESEWA_FORM_BRIDGE" && data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
      } else if (data.checkoutType === "KHALTI_REDIRECT" && data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
      }
    } catch {
      toast.error("Unable to start payment.");
    }
  };

  const handleSubmitManualProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentSession?.payment?.id) return;
    try {
      const res = await fetch(`/api/v1/payments/${paymentSession.payment.id}/manual-proof`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          providerRefId: manualTxRef,
          senderIdentifier: manualSender,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        toast.error(json.error?.message || "Could not submit payment proof.");
        return;
      }
      toast.success("Payment proof submitted! Our team will verify shortly.");
      setActivePaymentBooking(null);
      setPaymentSession(null);
      setManualTxRef("");
      setManualSender("");
      await loadData();
    } catch {
      toast.error("Error submitting proof.");
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBookingId) return;
    try {
      const res = await fetch(`/api/v1/maintenance/bookings/${reviewBookingId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          rating: reviewRating,
          commentEn: reviewComment,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        toast.error(json.error?.message || "Could not save review.");
        return;
      }
      toast.success("Thank you for rating our technician!");
      setReviewBookingId(null);
      setReviewComment("");
      await loadData();
    } catch {
      toast.error("Review failed.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 pt-10 pb-20 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Hero */}
        <section className="rounded-3xl bg-gradient-to-br from-emerald-950 via-slate-900 to-cyan-950 p-6 sm:p-10 text-white shadow-xl">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-cyan-400/20 px-3 py-1 text-xs font-bold text-cyan-200">
              <ShieldCheck className="w-4 h-4" />
              Verified Technicians · Fast Home Service
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {dict.maintenance.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-200">
              {dict.maintenance.subtitle}
            </p>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Booking Wizard */}
          <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-3">
                {dict.maintenance.selectCategory}
              </h2>
              {loading ? (
                <p className="text-sm text-slate-500">{dict.common.loading}</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {categories.map((cat) => {
                    const Icon = ICONS[cat.iconName] || Wrench;
                    const active = selectedCategoryId === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className={`flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                          active
                            ? "border-emerald-600 bg-emerald-50 ring-2 ring-emerald-500/30"
                            : "border-slate-200 hover:border-emerald-400 bg-white"
                        }`}
                      >
                        <div
                          className={`p-2 rounded-lg ${
                            active ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-bold text-slate-900 leading-snug">
                          {cat.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <form onSubmit={handleCreateBooking} className="space-y-5">
                <div className="space-y-3">
                  <h3 className="text-base font-bold text-slate-900">
                    {dict.maintenance.bookingDetails}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Service Area
                      </label>
                      <select
                        value={locationId}
                        onChange={(e) => setLocationId(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      >
                        <option value="">Select Area (Optional)</option>
                        {locations.map((loc) => (
                          <option key={loc.id} value={loc.id}>
                            {loc.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Street / Tole Address *
                      </label>
                      <input
                        required
                        value={addressEn}
                        onChange={(e) => setAddressEn(e.target.value)}
                        placeholder="e.g., Street name, Tole, City"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="Nearby landmark (optional)"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Contact Name *"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="Phone / WhatsApp (98...) *"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <input
                    required
                    value={issueTitleEn}
                    onChange={(e) => setIssueTitleEn(e.target.value)}
                    placeholder="Short issue summary (e.g., Bathroom pipe leaking)"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <textarea
                    required
                    rows={3}
                    value={issueDescriptionEn}
                    onChange={(e) => setIssueDescriptionEn(e.target.value)}
                    placeholder="Describe the repair problem in detail..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="space-y-3">
                  <h3 className="text-base font-bold text-slate-900">
                    {dict.maintenance.schedule}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <select
                      value={preferredSlot}
                      onChange={(e) => setPreferredSlot(e.target.value as PreferredSlot)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    >
                      {SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {dict.maintenance.slots[slot]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-bold text-slate-900">
                    {dict.maintenance.paymentChoice}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentPreference("PAY_ON_VISIT")}
                      className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                        paymentPreference === "PAY_ON_VISIT"
                          ? "border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-slate-200 text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <span className="block text-xs font-bold">{dict.maintenance.payOnVisit}</span>
                      <span className="block text-[11px] text-slate-500 mt-0.5">
                        {locale === "ne" ? "अग्रिम भुक्तानी आवश्यक छैन" : "No advance payment needed"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentPreference("PAY_NOW")}
                      className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                        paymentPreference === "PAY_NOW"
                          ? "border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                          : "border-slate-200 text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <span className="block text-xs font-bold">{dict.maintenance.payNow}</span>
                      <span className="block text-[11px] text-slate-500 mt-0.5">
                        {locale === "ne" ? "ऐच्छिक · ईसेवा / खल्ती / QR" : "Optional · eSewa / Khalti / QR"}
                      </span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 text-sm shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                >
                  {submitting ? dict.common.loading : dict.maintenance.submitBooking}
                </button>
              </form>
          </section>

          {/* Live Customer Booking Tracker */}
          <section className="lg:col-span-5 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-700" />
              {dict.maintenance.myBookings}
            </h2>

            {myBookings.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">
                {dict.maintenance.noBookings}
              </div>
            ) : (
              <div className="space-y-4">
                {myBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-mono font-bold text-slate-500">
                          {booking.bookingCode}
                        </span>
                        <h3 className="text-base font-bold text-slate-900">
                          {booking.categoryName}
                        </h3>
                        <p className="text-xs text-slate-600">{booking.issueTitle}</p>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          STATUS_BADGE[booking.status] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {dict.maintenance.status[booking.status]}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 space-y-1">
                      <p>
                        <strong>Address:</strong> {booking.address}
                      </p>
                      <p>
                        <strong>Schedule:</strong> {booking.preferredDate} ·{" "}
                        {dict.maintenance.slots[booking.preferredSlot]}
                      </p>
                      <p>
                        <strong>Payment:</strong>{" "}
                        {booking.inspectionFeePaid ? (
                          <span className="text-emerald-700 font-bold">
                            Paid ({formatNpr(booking.inspectionFeeNpr, locale)})
                          </span>
                        ) : booking.paymentPreference === "PAY_ON_VISIT" ? (
                          <span className="text-slate-700 font-semibold">
                            {dict.maintenance.payOnVisit}
                          </span>
                        ) : (
                          <span className="text-amber-700 font-semibold">
                            {dict.maintenance.payNow} (Pending)
                          </span>
                        )}
                      </p>
                    </div>

                    {booking.assignedProvider && (
                      <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-3 flex items-center justify-between">
                        <div className="text-xs">
                          <p className="font-bold text-indigo-950">
                            {dict.maintenance.assignedTechnician}: {booking.assignedProvider.fullName}
                          </p>
                          <p className="text-indigo-700">
                            ★ {booking.assignedProvider.avgRating.toFixed(1)} ·{" "}
                            {booking.assignedProvider.experienceYears} yrs exp
                          </p>
                        </div>
                        <a
                          href={`tel:${booking.assignedProvider.phone}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 text-white px-3 py-1.5 text-xs font-bold"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          {booking.assignedProvider.phone}
                        </a>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      {!booking.inspectionFeePaid && booking.status !== "CANCELLED" && (
                        <button
                          type="button"
                          onClick={() => {
                            setActivePaymentBooking(booking);
                            setPaymentSession(null);
                          }}
                          className={
                            booking.paymentPreference === "PAY_NOW"
                              ? "inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 text-white px-3 py-1.5 text-xs font-bold cursor-pointer hover:bg-emerald-800"
                              : "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer hover:bg-slate-50"
                          }
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          {booking.paymentPreference === "PAY_NOW"
                            ? dict.maintenance.payNow
                            : `${dict.maintenance.payNow} (${locale === "ne" ? "ऐच्छिक" : "Optional"})`}
                        </button>
                      )}

                      {booking.status === "COMPLETED" && !booking.review && (
                        <button
                          type="button"
                          onClick={() => setReviewBookingId(booking.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 text-white px-3 py-1.5 text-xs font-bold cursor-pointer hover:bg-amber-600"
                        >
                          <Star className="w-3.5 h-3.5" />
                          {dict.maintenance.rateService}
                        </button>
                      )}

                      {booking.review && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="w-4 h-4" />
                          Rated {booking.review.rating}/5
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Unified Payment Modal (eSewa / Khalti / Manual QR) */}
      {activePaymentBooking && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">{dict.payments.title}</h3>
              <button
                type="button"
                onClick={() => {
                  setActivePaymentBooking(null);
                  setPaymentSession(null);
                }}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Close
              </button>
            </div>
            <p className="text-sm text-slate-600">
              Booking <strong>{activePaymentBooking.bookingCode}</strong> ·{" "}
              <strong>{formatNpr(activePaymentBooking.inspectionFeeNpr, locale)}</strong>
            </p>

            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => startGatewayPayment(activePaymentBooking, "ESEWA")}
                className="w-full rounded-xl bg-[#60bb46] hover:bg-[#52a53b] text-white font-bold py-2.5 text-sm cursor-pointer"
              >
                {dict.payments.payWithEsewa}
              </button>
              <button
                type="button"
                onClick={() => startGatewayPayment(activePaymentBooking, "KHALTI")}
                className="w-full rounded-xl bg-[#5c2d91] hover:bg-[#4a2277] text-white font-bold py-2.5 text-sm cursor-pointer"
              >
                {dict.payments.payWithKhalti}
              </button>
              <button
                type="button"
                onClick={() => startGatewayPayment(activePaymentBooking, "MANUAL_QR_ESEWA")}
                className="w-full rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold py-2.5 text-sm cursor-pointer"
              >
                {dict.payments.payWithQr}
              </button>
            </div>

            {paymentSession?.checkoutType === "MANUAL_QR" && paymentSession.manualInstructions && (
              <form
                onSubmit={handleSubmitManualProof}
                className="border-t border-slate-200 pt-4 space-y-3"
              >
                <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-1 text-slate-700">
                  <p>
                    <strong>eSewa ID:</strong> {paymentSession.manualInstructions.esewaId} (
                    {paymentSession.manualInstructions.esewaName})
                  </p>
                  <p>
                    <strong>{paymentSession.manualInstructions.bankName}:</strong>{" "}
                    {paymentSession.manualInstructions.bankAccountNumber} (
                    {paymentSession.manualInstructions.bankAccountName})
                  </p>
                </div>
                <input
                  required
                  value={manualTxRef}
                  onChange={(e) => setManualTxRef(e.target.value)}
                  placeholder={dict.payments.txRef}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  value={manualSender}
                  onChange={(e) => setManualSender(e.target.value)}
                  placeholder={dict.payments.senderId}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-700 text-white font-bold py-2.5 text-sm cursor-pointer"
                >
                  {dict.payments.uploadProof}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Post-Job Review Modal */}
      {reviewBookingId && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReview}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-slate-900">{dict.maintenance.rateService}</h3>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className={`p-2 rounded-lg border cursor-pointer ${
                    star <= reviewRating
                      ? "bg-amber-400 border-amber-500 text-white"
                      : "bg-slate-50 border-slate-200 text-slate-400"
                  }`}
                >
                  <Star className="w-5 h-5 fill-current" />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share feedback on the technician's punctuality and repair quality..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setReviewBookingId(null)}
                className="rounded-lg border px-4 py-2 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                {dict.common.cancel}
              </button>
              <button
                type="submit"
                className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white cursor-pointer"
              >
                {dict.maintenance.submitReview}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
