import { useState, useCallback } from "react";
import "./App.css";

// ── Types ──────────────────────────────────────────────────────────────────

type Screen = "chat" | "hotel" | "split-setup" | "group-status" | "friend-view" | "participant" | "decline" | "confirm-decline" | "reunderwriting" | "james-plan" | "success" | "my-plan";
type DeclineOption = "redistribute" | "initiator" | "cancel";
type ParticipantStatus = "pending" | "committed" | "declined";

interface PaymentPlan {
  months: number;
  monthly: number;
  total: number;
  apr: number;
  label: string;
}

interface Participant {
  id: string;
  name: string;
  avatar: string;
  status: ParticipantStatus;
  plan?: PaymentPlan;
}

// ── Constants ──────────────────────────────────────────────────────────────

const HOTEL = {
  name: "The Mulia Resort & Villas",
  location: "Nusa Dua, Bali, Indonesia",
  nights: 5,
  checkIn: "May 15, 2026",
  checkOut: "May 20, 2026",
  guests: 4,
  total: 3000,
  perPerson: 750,
  image:
    "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80",
  description:
    "Beachfront 5-star resort with private pool villas, world-class spa, and direct ocean views.",
};

const PLANS: PaymentPlan[] = [
  { months: 0, monthly: 750, total: 750, apr: 0, label: "Pay in full" },
  { months: 3, monthly: 250, total: 750, apr: 0, label: "3 months" },
  { months: 6, monthly: 131, total: 786, apr: 15, label: "6 months" },
  { months: 12, monthly: 69, total: 828, apr: 18, label: "12 months" },
];

const INITIAL_PARTICIPANTS: Participant[] = [
  { id: "james", name: "James (you)", avatar: "JY", status: "committed" },
  { id: "sarah", name: "Sarah K.", avatar: "SK", status: "pending" },
  { id: "mike", name: "Mike T.", avatar: "MT", status: "pending" },
  { id: "emma", name: "Emma L.", avatar: "EL", status: "pending" },
];

// ── Helpers ────────────────────────────────────────────────────────────────

function money(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(n);
}

function Avatar({
  initials,
  status,
}: {
  initials: string;
  status: ParticipantStatus;
}) {
  const cls =
    status === "committed"
      ? "bg-green-100 text-green-700 border-green-300"
      : status === "declined"
        ? "bg-red-100 text-red-600 border-red-300"
        : "bg-gray-100 text-gray-500 border-gray-200";
  return (
    <div
      className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0 ${cls}`}
    >
      {initials}
    </div>
  );
}

function StatusBadge({ status }: { status: ParticipantStatus }) {
  if (status === "committed")
    return (
      <span className="text-xs text-green-600 font-medium">✓ Committed</span>
    );
  if (status === "declined")
    return (
      <span className="text-xs text-red-500 font-medium">✗ Declined</span>
    );
  return <span className="text-xs text-gray-400">Pending…</span>;
}

// ── App ────────────────────────────────────────────────────────────────────

export default function App() {
  const [screen, setScreen] = useState<Screen>("chat");
  const [chatStep, setChatStep] = useState(0);
  const [participants, setParticipants] =
    useState<Participant[]>(INITIAL_PARTICIPANTS);
  const [selectedPlan, setSelectedPlan] = useState<PaymentPlan>(PLANS[1]);
  const [copied, setCopied] = useState(false);
  const [demoRunning, setDemoRunning] = useState(false);
  const [redistributed, setRedistributed] = useState(false);
  const [declineOption, setDeclineOption] = useState<DeclineOption>("redistribute");
  const [reunderwritingStep, setReunderwritingStep] = useState(0);
  const [selectedPayerIndex, setSelectedPayerIndex] = useState(0);
  const [friendPlan, setFriendPlan] = useState<PaymentPlan>(PLANS[1]);
  const [friendConfirmed, setFriendConfirmed] = useState(false);

  const shareLink = `${window.location.origin}?checkout=bali-2026`;

  const copyLink = useCallback(async () => {
    await navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [shareLink]);

  const runDemo = useCallback(() => {
    setDemoRunning(true);
    setTimeout(
      () =>
        setParticipants((p) =>
          p.map((x) =>
            x.id === "sarah"
              ? { ...x, status: "committed", plan: PLANS[2] }
              : x,
          ),
        ),
      2000,
    );
    setTimeout(
      () =>
        setParticipants((p) =>
          p.map((x) =>
            x.id === "mike"
              ? { ...x, status: "committed", plan: PLANS[1] }
              : x,
          ),
        ),
      4000,
    );
    setTimeout(() => {
      setParticipants((p) =>
        p.map((x) => (x.id === "emma" ? { ...x, status: "declined" } : x)),
      );
      setDemoRunning(false);
      setScreen("decline");
    }, 6000);
  }, []);

  const handleRedistribute = useCallback(() => {
    setTimeout(() => setScreen("success"), 400);
  }, []);

  const restart = useCallback(() => {
    setScreen("hotel");
    setParticipants(INITIAL_PARTICIPANTS);
    setRedistributed(false);
    setDemoRunning(false);
    setSelectedPlan(PLANS[1]);
    setDeclineOption("redistribute");
    setReunderwritingStep(0);
    setFriendPlan(PLANS[1]);
    setFriendConfirmed(false);
  }, []);

  const committed = participants.filter((p) => p.status === "committed").length;

  // ── SCREEN: CHAT ─────────────────────────────────────────────────────────
  if (screen === "chat") {
    const handleSend = () => {
      setChatStep(1);
      setTimeout(() => setChatStep(2), 1800);
      setTimeout(() => setChatStep(3), 3800);
      setTimeout(() => setChatStep(4), 4600);
    };

    return (
      <Frame>
        <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
          <span className="font-semibold text-gray-900 text-sm">ChatGPT</span>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">GPT-4o</span>
        </div>

        <div className="flex flex-col" style={{ minHeight: "680px" }}>
          <div className="flex-1 p-4 space-y-4">

            {chatStep === 0 && (
              <p className="text-xs text-center text-gray-300 pt-8">Start the conversation below</p>
            )}

            {/* User message */}
            {chatStep >= 1 && (
              <div className="flex justify-end">
                <div className="bg-gray-100 rounded-2xl rounded-tr-sm px-4 py-3 max-w-[85%]">
                  <p className="text-sm text-gray-900">My friends and I want to book a luxury resort in Bali for 4 people. Looking for something around $3,000 total for 5 nights in May.</p>
                </div>
              </div>
            )}

            {/* Typing indicator */}
            {chatStep === 2 && (
              <div className="flex gap-2 items-start">
                <div className="w-7 h-7 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-bold shrink-0">G</div>
                <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                  <div className="flex gap-1 items-center h-4">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}

            {/* GPT response */}
            {chatStep >= 3 && (
              <div className="flex gap-2 items-start">
                <div className="w-7 h-7 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-bold shrink-0">G</div>
                <div className="space-y-3 max-w-[88%]">
                  <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                    <p className="text-sm text-gray-900 leading-relaxed">
                      Great choice! I found <strong>The Mulia Resort & Villas</strong> in Nusa Dua — a 5-star beachfront property with private pool villas and ocean views.
                    </p>
                    <p className="text-sm text-gray-900 leading-relaxed mt-2">
                      You can split the $3,000 with your group through <strong>Affirm Shared Checkout</strong>. Each person gets their own payment plan — no one needs to front the full cost.
                    </p>
                  </div>

                  {/* Hotel card */}
                  {chatStep >= 4 && (
                    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                      <img src={HOTEL.image} alt={HOTEL.name} className="w-full h-32 object-cover" />
                      <div className="p-3 space-y-2">
                        <p className="font-bold text-sm text-gray-900">{HOTEL.name}</p>
                        <p className="text-xs text-gray-400">{HOTEL.location} · {HOTEL.nights} nights · {HOTEL.guests} guests</p>
                        <p className="text-xs text-gray-400">{HOTEL.checkIn} – {HOTEL.checkOut}</p>
                        <div className="flex justify-between items-center pt-1">
                          <div>
                            <p className="text-xs text-gray-400">Total</p>
                            <p className="font-bold text-gray-900">{money(HOTEL.total)}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-gray-400">Per person</p>
                            <p className="font-bold text-indigo-600">{money(HOTEL.perPerson)}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => setScreen("hotel")}
                          className="w-full bg-indigo-600 text-white py-2.5 rounded-xl font-bold text-sm mt-1 shadow-md shadow-indigo-200"
                        >
                          Split with Affirm →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Input bar */}
          <div className="p-4 border-t border-gray-100 mt-auto">
            {chatStep === 0 ? (
              <div className="flex gap-2 items-center">
                <div className="flex-1 bg-gray-100 rounded-full px-4 py-2.5 text-sm text-gray-400 truncate">
                  My friends and I want to book a resort in Bali…
                </div>
                <button
                  onClick={handleSend}
                  className="w-9 h-9 bg-indigo-600 rounded-full flex items-center justify-center shrink-0 shadow-md shadow-indigo-200"
                >
                  <span className="text-white font-bold text-sm">↑</span>
                </button>
              </div>
            ) : (
              <div className="flex gap-2 items-center opacity-40 pointer-events-none">
                <div className="flex-1 bg-gray-100 rounded-full px-4 py-2.5 text-sm text-gray-400">
                  Message ChatGPT
                </div>
                <div className="w-9 h-9 bg-gray-300 rounded-full flex items-center justify-center shrink-0">
                  <span className="text-white font-bold text-sm">↑</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </Frame>
    );
  }

  // ── SCREEN: HOTEL ────────────────────────────────────────────────────────
  if (screen === "hotel") {
    return (
      <Frame>
        {/* Expedia nav */}
        <div className="bg-[#003580] px-4 py-3 flex items-center gap-3">
          <button onClick={() => setScreen("chat")} className="text-blue-200 text-lg leading-none">‹</button>
          <span className="text-white font-bold text-xl tracking-tight">expedia</span>
          <span className="text-blue-200 text-sm ml-auto">Hotels</span>
        </div>

        {/* Photo */}
        <div className="relative">
          <img
            src={HOTEL.image}
            alt={HOTEL.name}
            className="w-full h-52 object-cover"
          />
          <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-md">
            1 of 48 photos
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Info */}
          <div>
            <h1 className="text-lg font-bold text-gray-900">{HOTEL.name}</h1>
            <p className="text-sm text-gray-500">{HOTEL.location}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-yellow-400 text-sm">★★★★★</span>
              <span className="text-sm text-gray-400">2,847 reviews</span>
            </div>
          </div>

          <p className="text-sm text-gray-600">{HOTEL.description}</p>

          {/* Trip details */}
          <div className="bg-gray-50 rounded-xl p-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Check-in</span>
              <span className="font-medium text-gray-900">{HOTEL.checkIn}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Check-out</span>
              <span className="font-medium text-gray-900">
                {HOTEL.checkOut}
              </span>
            </div>
            <div className="flex justify-between border-t border-gray-200 pt-2">
              <span className="text-gray-500">
                {HOTEL.nights} nights · {HOTEL.guests} guests
              </span>
              <span className="font-bold text-gray-900 text-base">
                {money(HOTEL.total)}
              </span>
            </div>
          </div>

          {/* CTAs */}
          <button
            onClick={() => setScreen("split-setup")}
            className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 active:opacity-90"
          >
            <span>Split with Group via Affirm</span>
            <span>✦</span>
          </button>

          <button className="w-full bg-[#003580] text-white py-3 rounded-xl font-semibold text-sm">
            Book now — pay full price
          </button>
        </div>
      </Frame>
    );
  }

  // ── SCREEN: SPLIT SETUP ──────────────────────────────────────────────────
  if (screen === "split-setup") {
    return (
      <Frame>
        <div className="p-4 space-y-4">
          <button
            onClick={() => setScreen("hotel")}
            className="text-indigo-600 text-sm"
          >
            ← Back
          </button>

          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Split this booking
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Each person gets their own Affirm plan
            </p>
          </div>

          {/* Mini hotel card */}
          <div className="bg-indigo-50 rounded-xl p-3 flex gap-3">
            <img
              src={HOTEL.image}
              alt=""
              className="w-14 h-14 rounded-lg object-cover"
            />
            <div>
              <p className="font-semibold text-sm text-gray-900">
                {HOTEL.name}
              </p>
              <p className="text-xs text-gray-500">
                {HOTEL.nights} nights · Bali
              </p>
              <p className="text-sm font-bold text-indigo-600 mt-1">
                {money(HOTEL.total)} total
              </p>
            </div>
          </div>

          {/* Participants */}
          <p className="text-sm font-semibold text-gray-700">
            4 people · equal split
          </p>
          <div className="space-y-2">
            {INITIAL_PARTICIPANTS.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between bg-white border border-gray-100 rounded-xl px-3 py-3 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <Avatar initials={p.avatar} status="pending" />
                  <span className="text-sm font-medium text-gray-900">
                    {p.name}
                  </span>
                </div>
                <span className="font-bold text-gray-900">
                  {money(HOTEL.perPerson)}
                </span>
              </div>
            ))}
          </div>

          <div className="bg-gray-50 rounded-xl p-3 flex justify-between text-sm">
            <span className="text-gray-500">Each person pays</span>
            <span className="font-bold text-gray-900">
              {money(HOTEL.perPerson)}
            </span>
          </div>

          <button
            onClick={() => setScreen("group-status")}
            className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-base shadow-lg shadow-indigo-200"
          >
            Create Group Link
          </button>
        </div>
      </Frame>
    );
  }

  // ── SCREEN: GROUP STATUS ─────────────────────────────────────────────────
  if (screen === "group-status") {
    return (
      <Frame>
        <div className="p-4 space-y-4">
          <button
            onClick={() => setScreen("split-setup")}
            className="text-indigo-600 text-sm"
          >
            ← Back
          </button>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Group checkout</h2>
            <p className="text-sm text-gray-500 mt-1">
              Share the link — everyone picks their own plan
            </p>
          </div>

          {/* Share link */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 space-y-2">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">
              Share link
            </p>
            <p className="text-xs text-gray-500 font-mono break-all">
              {shareLink}
            </p>
            <button
              onClick={copyLink}
              className="w-full bg-white border border-gray-200 text-indigo-600 py-2 rounded-lg text-sm font-semibold"
            >
              {copied ? "✓ Copied!" : "Copy link"}
            </button>
          </div>

          {/* Participant list */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">
              {committed} of {participants.length} committed
            </p>
            <div className="space-y-2">
              {participants.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between bg-white border border-gray-100 rounded-xl px-3 py-3 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <Avatar initials={p.avatar} status={p.status} />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {p.name}
                      </p>
                      <StatusBadge status={p.status} />
                    </div>
                  </div>
                  <span className="font-semibold text-sm text-gray-700">
                    {money(HOTEL.perPerson)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {!demoRunning && (
            <button
              onClick={runDemo}
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-base shadow-lg shadow-indigo-200"
            >
              ▶ Simulate group responses
            </button>
          )}
          {demoRunning && (
            <p className="text-center text-sm text-gray-400 animate-pulse">
              Waiting for participants…
            </p>
          )}

          <button
            onClick={() => setScreen("friend-view")}
            className="w-full border border-indigo-200 text-indigo-600 py-3 rounded-xl text-sm font-semibold"
          >
            👤 See what friends receive →
          </button>
        </div>
      </Frame>
    );
  }

  // ── SCREEN: FRIEND VIEW ──────────────────────────────────────────────────
  if (screen === "friend-view") {
    return (
      <Frame>
        <div className="p-4 space-y-4">
          <button onClick={() => setScreen("group-status")} className="text-indigo-600 text-sm">
            ← Back
          </button>

          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Friend's perspective</p>
            <h2 className="text-xl font-bold text-gray-900 mt-0.5">What Sarah sees</h2>
          </div>

          {/* iMessage notification */}
          <div className="bg-gray-100 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">JY</div>
              <div>
                <p className="text-xs font-semibold text-gray-700">James Yoon</p>
                <p className="text-xs text-gray-400">via iMessage</p>
              </div>
              <span className="ml-auto text-xs text-gray-400">now</span>
            </div>
            <div className="bg-[#3478F6] text-white rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed">
              Hey! I found a sick resort in Bali 🌴 Can you split it with us? Each person pays $750 — you pick your own payment plan through Affirm. Takes 2 min 👇
            </div>
            <div className="bg-white border border-gray-200 rounded-xl px-3 py-2 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-700">affirm.com/group/bali-2026</p>
                <p className="text-xs text-gray-400">Tap to open</p>
              </div>
              <span className="text-indigo-600 text-xs font-semibold">Open →</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 h-px bg-gray-200" />
            <p className="text-xs text-gray-400">Sarah opens the link</p>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Affirm checkout from Sarah's POV */}
          <div className="border border-gray-200 rounded-2xl overflow-hidden">
            {/* Affirm header */}
            <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
              <span className="font-bold text-gray-900 text-sm" style={{ letterSpacing: "-0.5px" }}>affirm</span>
              <span className="text-xs text-gray-400">Secure checkout</span>
            </div>

            <div className="p-4 space-y-4 bg-white">
              {/* Invite banner */}
              <div className="bg-indigo-50 rounded-xl p-3 text-center">
                <p className="text-sm font-semibold text-indigo-800">James invited you to split a hotel booking</p>
                <p className="text-xs text-indigo-500 mt-0.5">3 of 4 people still pending</p>
              </div>

              {/* Hotel card */}
              <div className="rounded-xl overflow-hidden border border-gray-100 shadow-sm">
                <img src={HOTEL.image} alt={HOTEL.name} className="w-full h-28 object-cover" />
                <div className="p-3">
                  <p className="font-bold text-sm text-gray-900">{HOTEL.name}</p>
                  <p className="text-xs text-gray-400">{HOTEL.location} · {HOTEL.nights} nights</p>
                  <p className="text-xs text-gray-400">{HOTEL.checkIn} – {HOTEL.checkOut}</p>
                </div>
              </div>

              {/* Share */}
              <div className="bg-indigo-600 text-white rounded-xl p-3 flex justify-between items-center">
                <div>
                  <p className="text-xs opacity-70">Your share</p>
                  <p className="text-2xl font-bold">{money(HOTEL.perPerson)}</p>
                </div>
                <div className="text-right text-xs opacity-70">
                  <p>1 of 4 people</p>
                  <p>equal split</p>
                </div>
              </div>

              {/* Who else is in */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-gray-500">Group status</p>
                {[
                  { name: "James (organizer)", status: "committed" as ParticipantStatus },
                  { name: "You (Sarah)", status: "pending" as ParticipantStatus },
                  { name: "Mike T.", status: "pending" as ParticipantStatus },
                  { name: "Emma L.", status: "pending" as ParticipantStatus },
                ].map((p) => (
                  <div key={p.name} className="flex justify-between items-center text-sm">
                    <span className={p.name.startsWith("You") ? "font-semibold text-gray-900" : "text-gray-500"}>{p.name}</span>
                    <StatusBadge status={p.status} />
                  </div>
                ))}
              </div>

              {/* Plan picker */}
              {!friendConfirmed ? (
                <>
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-2">Choose your Affirm plan</p>
                    <div className="space-y-2">
                      {PLANS.map((plan) => (
                        <button
                          key={plan.label}
                          onClick={() => setFriendPlan(plan)}
                          className={`w-full text-left rounded-xl border-2 px-3 py-2.5 transition-all ${
                            friendPlan.label === plan.label
                              ? "border-indigo-600 bg-indigo-50"
                              : "border-gray-100 bg-white"
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="font-semibold text-sm text-gray-900">{plan.label}</p>
                              {plan.months > 0 && (
                                <p className="text-xs text-gray-400">{plan.apr === 0 ? "0% APR" : `${plan.apr}% APR`}</p>
                              )}
                            </div>
                            <p className="font-bold text-sm text-gray-900">
                              {money(plan.monthly)}{plan.months > 0 && <span className="text-xs font-normal text-gray-400">/mo</span>}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => setFriendConfirmed(true)}
                    className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-indigo-200"
                  >
                    Confirm my {money(HOTEL.perPerson)} share
                  </button>

                  <p className="text-xs text-center text-gray-400">Subject to credit approval · Powered by Affirm</p>
                </>
              ) : (
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center space-y-1">
                  <p className="text-2xl">✅</p>
                  <p className="font-bold text-green-800">You're in, Sarah!</p>
                  <p className="text-sm text-green-600">
                    {friendPlan.months === 0
                      ? `${money(HOTEL.perPerson)} locked in`
                      : `${money(friendPlan.monthly)}/mo for ${friendPlan.months} months · locked in`}
                  </p>
                  <p className="text-xs text-gray-400 pt-1">Waiting for the rest of the group to confirm</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </Frame>
    );
  }

  // ── SCREEN: PARTICIPANT ──────────────────────────────────────────────────
  if (screen === "participant") {
    return (
      <Frame>
        <div className="p-4 space-y-4">
          <button
            onClick={() => setScreen("group-status")}
            className="text-indigo-600 text-sm"
          >
            ← Back
          </button>
          <div className="bg-indigo-50 rounded-xl p-3 text-center">
            <p className="text-sm text-indigo-700 font-medium">
              James invited you to split a hotel booking
            </p>
          </div>

          {/* Hotel card */}
          <div className="rounded-xl overflow-hidden border border-gray-100 shadow-sm">
            <img
              src={HOTEL.image}
              alt={HOTEL.name}
              className="w-full h-36 object-cover"
            />
            <div className="p-3">
              <p className="font-bold text-gray-900">{HOTEL.name}</p>
              <p className="text-xs text-gray-500">
                {HOTEL.location} · {HOTEL.nights} nights
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {HOTEL.checkIn} – {HOTEL.checkOut}
              </p>
            </div>
          </div>

          {/* Your share */}
          <div className="bg-indigo-600 text-white rounded-xl p-4 text-center">
            <p className="text-sm opacity-80">Your share</p>
            <p className="text-4xl font-bold mt-1">{money(HOTEL.perPerson)}</p>
            <p className="text-xs opacity-60 mt-1">
              1 of 4 people · equal split
            </p>
          </div>

          {/* Plans */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">
              Choose your Affirm plan
            </p>
            <div className="space-y-2">
              {PLANS.map((plan) => (
                <button
                  key={plan.label}
                  onClick={() => setSelectedPlan(plan)}
                  className={`w-full text-left rounded-xl border-2 px-4 py-3 transition-all ${
                    selectedPlan.label === plan.label
                      ? "border-indigo-600 bg-indigo-50"
                      : "border-gray-100 bg-white"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-sm text-gray-900">
                        {plan.label}
                      </p>
                      {plan.months > 0 && (
                        <p className="text-xs text-gray-400">
                          {plan.apr === 0 ? "0% APR" : `${plan.apr}% APR`}
                          {plan.total > HOTEL.perPerson &&
                            ` · ${money(plan.total)} total`}
                        </p>
                      )}
                    </div>
                    <p className="font-bold text-gray-900">
                      {money(plan.monthly)}
                      {plan.months > 0 && (
                        <span className="text-xs font-normal text-gray-400">
                          /mo
                        </span>
                      )}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => setScreen("group-status")}
            className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-base shadow-lg shadow-indigo-200"
          >
            Confirm & Pay —{" "}
            {money(selectedPlan.monthly)}
            {selectedPlan.months > 0 ? "/mo" : ""}
          </button>

          <p className="text-xs text-center text-gray-400">
            Subject to credit approval · Powered by Affirm
          </p>
        </div>
      </Frame>
    );
  }

  // ── SCREEN: DECLINE ──────────────────────────────────────────────────────
  if (screen === "decline") {
    return (
      <Frame>
        <div className="p-4 space-y-4">
          <button
            onClick={() => setScreen("group-status")}
            className="text-indigo-600 text-sm"
          >
            ← Back
          </button>
          <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-center">
            <p className="text-3xl mb-2">⚠️</p>
            <p className="font-bold text-red-700 text-lg">
              Emma was not approved
            </p>
            <p className="text-sm text-red-400 mt-1">
              Affirm could not extend credit for Emma's {money(750)} share
            </p>
          </div>

          <p className="text-sm font-semibold text-gray-700">
            How would you like to proceed?
          </p>

          <div className="space-y-3">
            <button
              onClick={() => { setDeclineOption("redistribute"); setScreen("confirm-decline"); }}
              className="w-full text-left bg-white border-2 border-indigo-600 rounded-xl p-4"
            >
              <p className="font-bold text-gray-900">Redistribute equally</p>
              <p className="text-sm text-gray-500 mt-1">
                Each of the 3 remaining people pays{" "}
                <strong>{money(1000)}</strong> instead of {money(750)}
              </p>
              <span className="inline-block mt-2 text-xs text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded-full">
                Recommended
              </span>
            </button>

            <button
              onClick={() => { setDeclineOption("initiator"); setScreen("confirm-decline"); }}
              className="w-full text-left bg-white border border-gray-200 rounded-xl p-4"
            >
              <p className="font-bold text-gray-900">James covers the difference</p>
              <p className="text-sm text-gray-500 mt-1">
                James pays <strong>{money(1500)}</strong>, others keep{" "}
                {money(750)}
              </p>
            </button>

            <button
              onClick={() => { setDeclineOption("cancel"); setScreen("confirm-decline"); }}
              className="w-full text-left bg-white border border-gray-200 rounded-xl p-4"
            >
              <p className="font-bold text-gray-900">Cancel booking</p>
              <p className="text-sm text-gray-500 mt-1">
                No one is charged. Everyone is notified.
              </p>
            </button>
          </div>

          {/* Status summary */}
          <div className="space-y-2">
            {participants
              .filter((p) => p.status !== "declined")
              .map((p) => (
                <div
                  key={p.id}
                  className="flex justify-between items-center bg-green-50 rounded-xl px-3 py-2"
                >
                  <span className="text-sm text-gray-700">{p.name}</span>
                  <span className="text-sm font-semibold text-green-600">
                    ✓ {money(HOTEL.perPerson)}
                  </span>
                </div>
              ))}
            <div className="flex justify-between items-center bg-red-50 rounded-xl px-3 py-2">
              <span className="text-sm text-gray-700">Emma L.</span>
              <span className="text-sm font-semibold text-red-500">
                ✗ Declined
              </span>
            </div>
          </div>
        </div>
      </Frame>
    );
  }

  // ── SCREEN: CONFIRM DECLINE ─────────────────────────────────────────────
  if (screen === "confirm-decline") {
    const isCancel = declineOption === "cancel";
    const isInitiator = declineOption === "initiator";

    const title = isCancel
      ? "Cancel booking?"
      : isInitiator
        ? "You'll cover the difference"
        : "Redistribute equally?";

    const description = isCancel
      ? "No one will be charged. Emma and all participants will be notified that the booking was cancelled."
      : isInitiator
        ? `Your share increases from ${money(750)} to ${money(1500)}. Sarah and Mike keep their original ${money(750)} plans.`
        : `Your share and Sarah's and Mike's shares each increase from ${money(750)} to ${money(1000)}.`;

    const ctaLabel = isCancel ? "Yes, cancel booking" : "Confirm & continue";
    const ctaStyle = isCancel
      ? "w-full bg-red-600 text-white py-4 rounded-xl font-bold text-base shadow-lg shadow-red-100"
      : "w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-base shadow-lg shadow-indigo-200";

    const handleConfirm = () => {
      if (isCancel) {
        restart();
      } else {
        setRedistributed(declineOption === "redistribute");
        setReunderwritingStep(0);
        setScreen("reunderwriting");
      }
    };

    return (
      <Frame>
        <div className="p-4 space-y-4">
          <button
            onClick={() => setScreen("decline")}
            className="text-indigo-600 text-sm"
          >
            ← Back
          </button>

          <div className="text-center py-2">
            <div className="text-4xl mb-3">{isCancel ? "🚫" : "✅"}</div>
            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
            <p className="text-sm text-gray-500 mt-2">{description}</p>
          </div>

          {/* Summary of new amounts */}
          {!isCancel && (
            <div className="bg-gray-50 rounded-xl p-4 space-y-2">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Updated breakdown</p>
              {[
                { name: "James (you)", amount: isInitiator ? 1500 : 1000 },
                { name: "Sarah K.", amount: isInitiator ? 750 : 1000 },
                { name: "Mike T.", amount: isInitiator ? 750 : 1000 },
              ].map((p) => (
                <div key={p.name} className="flex justify-between text-sm">
                  <span className="text-gray-600">{p.name}</span>
                  <span className="font-bold text-gray-900">{money(p.amount)}</span>
                </div>
              ))}
              <div className="border-t border-gray-200 pt-2 flex justify-between text-sm">
                <span className="text-gray-500">Expedia receives</span>
                <span className="font-bold text-green-700">{money(3000)}</span>
              </div>
            </div>
          )}

          <button onClick={handleConfirm} className={ctaStyle}>
            {ctaLabel}
          </button>

          <button
            onClick={() => setScreen("decline")}
            className="w-full border border-gray-200 text-gray-400 py-3 rounded-xl text-sm"
          >
            Go back
          </button>
        </div>
      </Frame>
    );
  }

  // ── SCREEN: RE-UNDERWRITING ──────────────────────────────────────────────
  if (screen === "reunderwriting") {
    const isInitiator = declineOption === "initiator";
    const people = isInitiator
      ? [{ name: "James (you)", amount: 1500 }]
      : [
          { name: "James (you)", amount: 1000 },
          { name: "Sarah K.", amount: 1000 },
          { name: "Mike T.", amount: 1000 },
        ];

    const startCheck = () => {
      people.forEach((_, i) => {
        setTimeout(() => {
          setReunderwritingStep(i + 1);
          if (i === people.length - 1) {
            setTimeout(() => setScreen("james-plan"), 1000);
          }
        }, (i + 1) * 1500);
      });
    };

    return (
      <Frame>
        <div className="p-4 space-y-6">
          <button onClick={() => setScreen("confirm-decline")} className="text-indigo-600 text-sm">
            ← Back
          </button>
          <div className="text-center pt-2">
            <p className="text-sm font-semibold text-gray-400 uppercase tracking-wide">
              Re-underwriting
            </p>
            <h2 className="text-xl font-bold text-gray-900 mt-1">
              Checking new amounts
            </h2>
            <p className="text-sm text-gray-400 mt-1">
              Affirm is re-verifying credit for updated shares
            </p>
          </div>

          <div className="space-y-3">
            {people.map((p, i) => {
              const done = reunderwritingStep > i;
              const active = reunderwritingStep === i && i > 0 ? false : reunderwritingStep === i;
              const pending = reunderwritingStep < i;
              return (
                <div
                  key={p.name}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 transition-all ${
                    done
                      ? "border-green-200 bg-green-50"
                      : active
                        ? "border-indigo-300 bg-indigo-50"
                        : "border-gray-100 bg-white"
                  }`}
                >
                  <div>
                    <p className={`text-sm font-semibold ${done ? "text-green-800" : pending ? "text-gray-400" : "text-gray-900"}`}>
                      {p.name}
                    </p>
                    <p className="text-xs text-gray-400">{money(p.amount)} share</p>
                  </div>
                  <div>
                    {done && <span className="text-green-600 font-bold text-sm">✓ Approved</span>}
                    {!done && !pending && <span className="text-indigo-500 text-xs animate-pulse">Checking…</span>}
                    {pending && <span className="text-gray-300 text-xs">Pending</span>}
                  </div>
                </div>
              );
            })}
          </div>

          {reunderwritingStep === 0 && (
            <button
              onClick={startCheck}
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-base shadow-lg shadow-indigo-200"
            >
              Run re-underwriting
            </button>
          )}

          {reunderwritingStep > 0 && reunderwritingStep < people.length && (
            <p className="text-center text-sm text-gray-400 animate-pulse">
              Verifying with Affirm…
            </p>
          )}

          {reunderwritingStep >= people.length && (
            <p className="text-center text-sm text-green-600 font-semibold animate-pulse">
              All approved — finalizing booking…
            </p>
          )}
        </div>
      </Frame>
    );
  }

  // ── SCREEN: JAMES PLAN ──────────────────────────────────────────────────
  if (screen === "james-plan") {
    const jamesShare = declineOption === "initiator" ? 1500 : redistributed ? 1000 : 750;

    const friendShare = declineOption === "initiator" ? 750 : redistributed ? 1000 : 750;

    const jamesPlans = PLANS.map(p => ({
      ...p,
      monthly: p.months === 0 ? jamesShare : Math.round(jamesShare / p.months),
      total: p.months === 0 ? jamesShare : Math.round(jamesShare * (1 + (p.apr / 100) * p.months / 12)),
    }));

    return (
      <Frame>
        <div className="p-4 space-y-4">
          <button onClick={() => setScreen("reunderwriting")} className="text-indigo-600 text-sm">
            ← Back
          </button>
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 text-center">
            <p className="text-2xl mb-1">🎯</p>
            <p className="font-bold text-indigo-900">Almost there — your turn</p>
            <p className="text-sm text-indigo-500 mt-1">Your friends are locked in. Choose your plan to confirm.</p>
          </div>

          {/* Friends locked in */}
          <div className="space-y-2">
            {[
              { name: "Sarah K.", share: friendShare },
              { name: "Mike T.", share: friendShare },
            ].map((p) => (
              <div key={p.name} className="flex justify-between items-center bg-green-50 rounded-xl px-3 py-2.5">
                <span className="text-sm text-gray-700">{p.name}</span>
                <span className="text-sm text-green-600 font-semibold">✓ {money(p.share)} locked in</span>
              </div>
            ))}
          </div>

          {/* James's share */}
          <div className="bg-indigo-600 text-white rounded-xl p-4 text-center">
            <p className="text-sm opacity-80">Your share</p>
            <p className="text-4xl font-bold mt-1">{money(jamesShare)}</p>
            <p className="text-xs opacity-60 mt-1">Booking holds until you confirm</p>
          </div>

          {/* Plan picker */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">Choose your Affirm plan</p>
            <div className="space-y-2">
              {jamesPlans.map((plan) => (
                <button
                  key={plan.label}
                  onClick={() => setSelectedPlan(plan)}
                  className={`w-full text-left rounded-xl border-2 px-4 py-3 transition-all ${
                    selectedPlan.label === plan.label
                      ? "border-indigo-600 bg-indigo-50"
                      : "border-gray-100 bg-white"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-sm text-gray-900">{plan.label}</p>
                      {plan.months > 0 && (
                        <p className="text-xs text-gray-400">
                          {plan.apr === 0 ? "0% APR" : `${plan.apr}% APR`}
                        </p>
                      )}
                    </div>
                    <p className="font-bold text-gray-900">
                      {money(plan.monthly)}
                      {plan.months > 0 && <span className="text-xs font-normal text-gray-400">/mo</span>}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => setScreen("success")}
            className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-base shadow-lg shadow-indigo-200"
          >
            Confirm & book — {money(selectedPlan.monthly)}{selectedPlan.months > 0 ? "/mo" : ""}
          </button>

          <p className="text-xs text-center text-gray-400">
            Subject to credit approval · Powered by Affirm
          </p>
        </div>
      </Frame>
    );
  }

  // ── SCREEN: SUCCESS ──────────────────────────────────────────────────────
  if (screen === "success") {
    const finalShare = redistributed ? 1000 : 750;
    const payers = [
      { name: "James (you)", plan: PLANS[1], share: finalShare },
      { name: "Sarah K.", plan: PLANS[2], share: finalShare },
      { name: "Mike T.", plan: PLANS[1], share: finalShare },
    ];

    return (
      <Frame>
        <div className="p-4 space-y-4">
          <div className="text-center py-4 space-y-1">
            <div className="text-5xl">🎉</div>
            <h2 className="text-xl font-bold text-gray-900">
              Booking confirmed!
            </h2>
            <p className="text-sm text-gray-400">
              Everyone's in. See you in Bali.
            </p>
          </div>

          {/* Merchant payout */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex justify-between items-center">
            <div>
              <p className="font-bold text-green-800 text-sm">
                Expedia receives
              </p>
              <p className="text-xs text-green-500">
                Single order · instant payout
              </p>
            </div>
            <p className="text-2xl font-bold text-green-700">
              {money(HOTEL.total)}
            </p>
          </div>

          {/* Hotel */}
          <div className="flex gap-3 bg-gray-50 rounded-xl p-3">
            <img
              src={HOTEL.image}
              alt=""
              className="w-14 h-14 rounded-lg object-cover"
            />
            <div>
              <p className="font-semibold text-sm text-gray-900">
                {HOTEL.name}
              </p>
              <p className="text-xs text-gray-400">
                {HOTEL.checkIn} – {HOTEL.checkOut}
              </p>
              <p className="text-xs text-gray-400">
                {HOTEL.guests} guests · Bali
              </p>
            </div>
          </div>

          {/* Individual plans */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">
              Individual payment plans
            </p>
            <div className="space-y-2">
              {payers.map((p, i) => (
                <button
                  key={p.name}
                  onClick={() => { setSelectedPayerIndex(i); setScreen("my-plan"); }}
                  className="w-full text-left bg-white border border-gray-100 rounded-xl px-3 py-3 shadow-sm flex justify-between items-center active:bg-gray-50"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">{p.name}</p>
                    <p className="text-xs text-gray-400">
                      {p.plan.months === 0
                        ? "Paid in full"
                        : `${p.plan.months} mo · ${p.plan.apr === 0 ? "0%" : p.plan.apr + "%"} APR`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <p className="font-bold text-sm text-gray-900">
                        {p.plan.months === 0
                          ? money(p.share)
                          : `${money(Math.round(p.share / p.plan.months))}/mo`}
                      </p>
                      <p className="text-xs text-gray-400">{money(p.share)} total</p>
                    </div>
                    <span className="text-gray-300 text-sm">›</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-center text-gray-400">
            Powered by Affirm · Each loan individually underwritten
          </p>

          <button
            onClick={restart}
            className="w-full border border-gray-200 text-gray-500 py-3 rounded-xl text-sm"
          >
            ↩ Restart demo
          </button>
        </div>
      </Frame>
    );
  }

  // ── SCREEN: MY PLAN ─────────────────────────────────────────────────────
  if (screen === "my-plan") {
    const finalShare = redistributed ? 1000 : 750;
    const payers = [
      { name: "James (you)", plan: PLANS[1], share: declineOption === "initiator" ? 1500 : finalShare },
      { name: "Sarah K.", plan: PLANS[2], share: finalShare },
      { name: "Mike T.", plan: PLANS[1], share: finalShare },
    ];
    const payer = payers[selectedPayerIndex];
    const { plan, share, name } = payer;
    const isOnePay = plan.months === 0;
    const monthly = isOnePay ? share : Math.round(share / plan.months);
    const months = isOnePay ? 1 : plan.months;

    // Generate due dates starting May 15
    const startDate = new Date(2026, 4, 15);
    const payments = Array.from({ length: months }, (_, i) => {
      const d = new Date(startDate);
      d.setMonth(d.getMonth() + i);
      return {
        index: i,
        due: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        amount: monthly,
      };
    });

    return (
      <Frame>
        <div className="p-4 space-y-4">
          <button onClick={() => setScreen("success")} className="text-indigo-600 text-sm">
            ← Back
          </button>

          {/* Header */}
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Payment plan</p>
            <h2 className="text-xl font-bold text-gray-900 mt-0.5">{name}</h2>
          </div>

          {/* Summary card */}
          <div className="bg-indigo-600 text-white rounded-2xl p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs opacity-70">Total loan amount</p>
                <p className="text-3xl font-bold">{money(share)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs opacity-70">APR</p>
                <p className="text-lg font-bold">{plan.apr === 0 ? "0%" : `${plan.apr}%`}</p>
              </div>
            </div>
            <div className="border-t border-white/20 pt-3 flex justify-between text-sm">
              <div>
                <p className="opacity-70 text-xs">Monthly payment</p>
                <p className="font-bold">{isOnePay ? "Paid in full" : money(monthly)}</p>
              </div>
              <div className="text-right">
                <p className="opacity-70 text-xs">Term</p>
                <p className="font-bold">{isOnePay ? "One-time" : `${months} months`}</p>
              </div>
            </div>
          </div>

          {/* Hotel context */}
          <div className="flex gap-3 items-center bg-gray-50 rounded-xl p-3">
            <img src={HOTEL.image} alt="" className="w-12 h-12 rounded-lg object-cover" />
            <div>
              <p className="text-sm font-semibold text-gray-900">{HOTEL.name}</p>
              <p className="text-xs text-gray-400">{HOTEL.checkIn} – {HOTEL.checkOut} · Bali</p>
            </div>
          </div>

          {/* Payment schedule */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">Payment schedule</p>
            <div className="space-y-2">
              {payments.map((p, i) => (
                <div
                  key={i}
                  className={`flex justify-between items-center rounded-xl px-4 py-3 ${
                    i === 0 ? "bg-indigo-50 border border-indigo-100" : "bg-white border border-gray-100"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      i === 0 ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-400"
                    }`}>
                      {i + 1}
                    </div>
                    <div>
                      <p className="text-sm text-gray-700">{p.due}</p>
                      {i === 0 && <p className="text-xs text-indigo-500 font-medium">Next payment</p>}
                    </div>
                  </div>
                  <p className="font-bold text-sm text-gray-900">{money(p.amount)}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-center text-gray-400">
            Powered by Affirm · Loan #{Math.random().toString(36).slice(2, 10).toUpperCase()}
          </p>
        </div>
      </Frame>
    );
  }

  return null;
}

// ── Mobile frame ───────────────────────────────────────────────────────────

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-200 flex items-start justify-center py-8 px-4">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* Status bar */}
        <div className="bg-white px-6 py-2 flex justify-between text-xs text-gray-500">
          <span>9:41</span>
          <span className="font-medium">Affirm</span>
          <span>🔋</span>
        </div>
        <div className="overflow-y-auto" style={{ maxHeight: "820px" }}>
          {children}
        </div>
      </div>
    </div>
  );
}
