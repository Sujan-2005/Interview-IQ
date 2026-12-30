import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { BsCheckCircleFill } from "react-icons/bs";
import AppShell from "../components/AppShell";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Badge, Button, Card } from "../components/ui/Primitives";
import api, { getApiErrorMessage } from "../utils/api";
import { setUserData } from "../redux/userSlice";
import { useToast } from "../components/ToastProvider";

const FALLBACK_PLANS = [
  {
    id: "free",
    name: "Starter Free",
    amount: 0,
    credits: 100,
    description: "Get started with AI mock interviews and core resume checks.",
    features: [
      "100 AI Interview Credits",
      "Resume Parser & Skill Extraction",
      "Voice & Text Interview Mode",
      "PDF Performance Report",
    ],
  },
  {
    id: "pro",
    name: "Pro Career Pack",
    amount: 500,
    credits: 650,
    badge: "Popular",
    description: "Best value for intensive job search and multi-round prep.",
    features: [
      "650 AI Interview Credits",
      "Adaptive Difficulty & Coding Rounds",
      "Priority Multi-Provider AI Engine",
      "Comprehensive PDF & Topic Insights",
    ],
  },
  {
    id: "basic",
    name: "Growth Pack",
    amount: 100,
    credits: 150,
    description: "Ideal for focused weekly interview prep and skill tracking.",
    features: [
      "150 AI Interview Credits",
      "Deep Resume Gap Analysis",
      "Full Performance Analytics",
      "Unlimited History Access",
    ],
  },
];

function Pricing() {
  const { userData } = useSelector((state) => state.user);
  const [plans, setPlans] = useState(FALLBACK_PLANS);
  const [payments, setPayments] = useState([]);
  const [loadingPlan, setLoadingPlan] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/api/payment/plans");
        if (Array.isArray(res.data) && res.data.length) {
          // Order free, pro, basic for 3-column layout with Popular center card
          const order = { free: 0, pro: 1, basic: 2 };
          setPlans([...res.data].sort((a, b) => (order[a.id] ?? 9) - (order[b.id] ?? 9)));
        }
      } catch {
        // use fallback
      }

      if (userData) {
        try {
          const hist = await api.get("/api/payment/history");
          setPayments(hist.data);
        } catch {
          // ignore
        }
      }
    };
    load();
  }, [userData]);

  const handlePayment = async (plan) => {
    if (!userData) {
      navigate("/login", { state: { from: "/pricing" } });
      return;
    }
    if (plan.amount <= 0) {
      navigate("/dashboard");
      return;
    }
    if (!window.Razorpay) {
      toast.error("Razorpay checkout script failed to load. Please refresh.");
      return;
    }

    setLoadingPlan(plan.id);
    try {
      const orderRes = await api.post("/api/payment/order", { planId: plan.id });

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderRes.data.amount,
        currency: orderRes.data.currency || "INR",
        name: "InterviewIQ",
        description: `${plan.name} — ${plan.credits} Credits`,
        order_id: orderRes.data.id,
        handler: async function (response) {
          try {
            const verifyRes = await api.post("/api/payment/verify", response);
            if (verifyRes.data?.user) {
              dispatch(setUserData(verifyRes.data.user));
            }
            toast.success("Payment verified! Credits added to your account.");
            const hist = await api.get("/api/payment/history");
            setPayments(hist.data);
          } catch (err) {
            toast.error(getApiErrorMessage(err, "Payment verification failed"));
          }
        },
        theme: { color: "#0F3D1E" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not initiate payment"));
    } finally {
      setLoadingPlan(null);
    }
  };

  const content = (
    <div className="space-y-10">
      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isPro = plan.id === "pro";
          return (
            <Card key={plan.id} dark={isPro} className="p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold">{plan.name}</h2>
                  {plan.badge && <Badge tone="lime">{plan.badge}</Badge>}
                </div>

                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-3xl font-extrabold tabular-nums">₹{plan.amount}</span>
                  <span className={`text-xs ${isPro ? "text-white/70" : "text-[#5A655E]"}`}>
                    / {plan.credits} Credits
                  </span>
                </div>

                <p className={`text-sm mb-6 ${isPro ? "text-white/80" : "text-[#5A655E]"}`}>
                  {plan.description}
                </p>

                <ul className="space-y-2.5 mb-8">
                  {(plan.features || []).map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm">
                      <BsCheckCircleFill
                        size={14}
                        className={isPro ? "text-[#B8F226]" : "text-[#0F3D1E]"}
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                variant={isPro ? "accent" : "primary"}
                disabled={loadingPlan === plan.id}
                onClick={() => handlePayment(plan)}
                className="w-full"
              >
                {loadingPlan === plan.id
                  ? "Processing..."
                  : plan.amount === 0
                  ? "Included Free"
                  : `Buy ${plan.credits} Credits`}
              </Button>
            </Card>
          );
        })}
      </div>

      {userData && (
        <Card className="p-6">
          <h3 className="text-base font-bold text-[#111827] mb-4">Transaction History</h3>
          {payments.length === 0 ? (
            <p className="text-sm text-[#5A655E]">No credit purchases recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E3E7DC] text-[#5A655E]">
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 pr-4">Plan</th>
                    <th className="py-2.5 pr-4">Amount</th>
                    <th className="py-2.5 pr-4">Credits</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E7DC]">
                  {payments.map((p) => (
                    <tr key={p._id}>
                      <td className="py-3 pr-4 tabular-nums">
                        {new Date(p.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 pr-4 font-semibold capitalize">{p.planId}</td>
                      <td className="py-3 pr-4 tabular-nums">₹{p.amount}</td>
                      <td className="py-3 pr-4 tabular-nums">+{p.credits}</td>
                      <td className="py-3">
                        <Badge
                          tone={
                            p.status === "paid"
                              ? "success"
                              : p.status === "failed"
                              ? "error"
                              : "warning"
                          }
                        >
                          {p.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );

  if (userData) {
    return (
      <AppShell
        title="Pricing & Credits"
        subtitle="Manage your credit balance and view transaction history"
      >
        {content}
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8F4] flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <Badge tone="lime" className="mb-3">
            Credit Packs
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#111827]">
            Choose your preparation plan
          </h1>
          <p className="text-sm sm:text-base text-[#5A655E] mt-2">
            One-time credit packs with no recurring lock-in.
          </p>
        </div>
        {content}
      </main>
      <Footer />
    </div>
  );
}

export default Pricing;
