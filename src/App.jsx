import React, { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  CalendarClock,
  FileText,
  LayoutDashboard,
  Lock,
  Mail,
  MessageSquareText,
  Mic,
  User,
  Users,
  X,
} from "lucide-react";
import { supabase } from "./lib/supabase";
import { addDays, cls, currency, getSubscriptionState } from "./lib/appUtils";
import { Badge, Button, Card, CardContent, Input, Label, Stat, Textarea } from "./components/ui/primitives";
import { Navbar as LandingNavbar } from "./components/landing/Navbar";
import { Hero as LandingHero } from "./components/landing/Hero";
import { ProblemSection as LandingProblemSection } from "./components/landing/ProblemSection";
import { HowItWorks as LandingHowItWorks } from "./components/landing/HowItWorks";
import { AuditCalculator as LandingAuditCalculator } from "./components/landing/AuditCalculator";
import { Pricing as LandingPricing } from "./components/landing/Pricing";
import { PortalPreview as LandingPortalPreview } from "./components/landing/PortalPreview";
import { Footer as LandingFooter } from "./components/landing/Footer";

const TOOL_CATALOG = [
  {
    title: "AI Scheduling Assistant",
    desc: "Books calls, appointments, and callbacks while syncing to an owner or manager workflow.",
    impact: "Fewer missed bookings",
    icon: CalendarClock,
    category: "Scheduling",
    price: 299,
  },
  {
    title: "Voice-Based Lead Follow-Up",
    desc: "Automated follow-ups using your approved voice style for callbacks, reminders, and quote check-ins.",
    impact: "More closed leads",
    icon: Mic,
    category: "Sales",
    price: 399,
  },
  {
    title: "Team Visibility Board",
    desc: "Give owners and managers a simple live view of who is active, what is moving, and where help is needed.",
    impact: "Faster team visibility",
    icon: Users,
    category: "Operations",
    price: 499,
  },
  {
    title: "Customer Response Assistant",
    desc: "Answers common questions, captures inquiries, and routes high-value leads faster.",
    impact: "Faster response times",
    icon: MessageSquareText,
    category: "Customer Service",
    price: 249,
  },
  {
    title: "Owner KPI Dashboard",
    desc: "See lead flow, team activity, jobs, follow-up status, and money-impact metrics in one place.",
    impact: "Better visibility",
    icon: LayoutDashboard,
    category: "Reporting",
    price: 349,
  },
  {
    title: "Paperwork Automation",
    desc: "Cuts manual admin with auto-filled forms, reminders, summaries, and client follow-up workflows.",
    impact: "Less paperwork",
    icon: FileText,
    category: "Automation",
    price: 279,
  },
];

const DEFAULT_SCHEDULING_SETTINGS = {
  managerName: "Brandon",
  managerPhone: "",
  managerEmail: "",
  businessHours: {
    monday: { enabled: true, start: "09:00", end: "17:00" },
    tuesday: { enabled: true, start: "09:00", end: "17:00" },
    wednesday: { enabled: true, start: "09:00", end: "17:00" },
    thursday: { enabled: true, start: "09:00", end: "17:00" },
    friday: { enabled: true, start: "09:00", end: "17:00" },
    saturday: { enabled: false, start: "10:00", end: "14:00" },
    sunday: { enabled: false, start: "10:00", end: "14:00" },
  },
  appointmentLength: 30,
  routingMode: "manager_phone",
  missedCallText:
    "Thanks for reaching out. We missed your call, but you can book a time here and we'll get back to you quickly.",
};

const DEFAULT_VOICE_SETTINGS = {
  businessName: "Brandon's LLC",
  voiceStyle: "Professional and friendly",
  brandVoiceNotes: "Warm, direct, helpful, and not pushy.",
  managerPhone: "",
  callbackWindow: "within_15_min",
  followupTone: "helpful",
  openingLine: "Hi, this is Brandon's LLC following up on your recent inquiry.",
  followupGoal: "Book an appointment or callback.",
  voicemailScript:
    "Hi, this is Brandon's LLC. We saw your request and wanted to follow up. Reply to this message or book a time with us and we'll take care of you.",
};

const DEFAULT_RESPONSE_SETTINGS = {
  assistantName: "BlackRidge Reply Bot",
  businessTone: "Helpful and fast",
  fallbackEmail: "",
  fallbackPhone: "",
  autoReplyEnabled: true,
  afterHoursReply: "Thanks for reaching out. We got your message and will reply as soon as possible.",
};

const KPI_PERIODS = ["Today", "This Week", "This Month"];
const RESPONSE_CHANNELS = ["Website Chat", "SMS", "Email", "Facebook", "Instagram", "Google Business"];
const RESPONSE_STATUSES = ["New", "Auto-Replied", "Needs Human", "Resolved"];
const DOC_TYPES = ["Estimate", "Invoice", "Service Agreement", "Work Order"];
const EMPLOYEE_STATUS_OPTIONS = ["On Shift", "On Break", "In Field", "Finished", "Needs Help"];
const FOLLOWUP_STAGES = ["New Lead", "Contacted", "Awaiting Reply", "Booked", "Closed Lost"];
const WEEKDAY_LABELS = [
  ["monday", "Monday"],
  ["tuesday", "Tuesday"],
  ["wednesday", "Wednesday"],
  ["thursday", "Thursday"],
  ["friday", "Friday"],
  ["saturday", "Saturday"],
  ["sunday", "Sunday"],
];
const INDUSTRIES = [
  "Cleaning",
  "Contractor",
  "Property Management",
  "Warehouse / Logistics",
  "Home Services",
  "Automotive",
  "Healthcare",
  "Other",
];
const PROBLEMS = [
  "Missed calls",
  "No lead follow-up",
  "Manual scheduling",
  "Messy employee tracking",
  "No dashboard / reporting",
  "Too much paperwork",
  "Slow customer response times",
  "No review request system",
];

async function fetchBusinessWorkspace(userId) {
  const { data: userRows, error: userError } = await supabase
    .from("users")
    .select("id, business_id, full_name, email")
    .eq("id", userId)
    .limit(1);

  if (userError) throw userError;
  const userRow = userRows?.[0] ?? null;

  if (!userRow) {
    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) throw authError;
    if (!authUser) throw new Error("Authenticated user not found.");

    const businessName = authUser.user_metadata?.business_name || "New Business";
    const industry = authUser.user_metadata?.industry || "Other";
    const fullName = authUser.user_metadata?.full_name || "";

    const { data: createdBusinesses, error: businessCreateError } = await supabase
      .from("businesses")
      .insert({
        owner_user_id: authUser.id,
        name: businessName,
        industry,
        scheduling_settings: DEFAULT_SCHEDULING_SETTINGS,
        voice_settings: {
          ...DEFAULT_VOICE_SETTINGS,
          businessName,
        },
        response_settings: {
          ...DEFAULT_RESPONSE_SETTINGS,
          fallbackEmail: authUser.email || "",
        },
      })
      .select();

    if (businessCreateError) throw businessCreateError;
    const createdBusiness = createdBusinesses?.[0];
    if (!createdBusiness) throw new Error("Business row was not created.");

    const { error: userCreateError } = await supabase.from("users").insert({
      id: authUser.id,
      business_id: createdBusiness.id,
      full_name: fullName,
      email: authUser.email || "",
    });

    if (userCreateError) throw userCreateError;

    return fetchBusinessWorkspace(userId);
  }

  const businessId = userRow.business_id;
  const [
    { data: businesses, error: businessError },
    { data: leads, error: leadsError },
    { data: bookings, error: bookingsError },
    { data: employees, error: employeesError },
    { data: kpis, error: kpisError },
    { data: messages, error: messagesError },
    { data: documents, error: documentsError },
    { data: plans, error: plansError },
    { data: subscriptions, error: subscriptionsError },
    { data: payments, error: paymentsError },
  ] = await Promise.all([
    supabase.from("businesses").select("*").eq("id", businessId).limit(1),
    supabase.from("leads").select("*").eq("business_id", businessId).order("created_at", { ascending: false }),
    supabase.from("bookings").select("*").eq("business_id", businessId).order("created_at", { ascending: false }),
    supabase.from("employees").select("*").eq("business_id", businessId).order("updated_at", { ascending: false }),
    supabase.from("kpis").select("*").eq("business_id", businessId).order("created_at", { ascending: false }),
    supabase.from("messages").select("*").eq("business_id", businessId).order("created_at", { ascending: false }),
    supabase.from("documents").select("*").eq("business_id", businessId).order("created_at", { ascending: false }),
    supabase.from("plans").select("*").eq("is_active", true).order("price_monthly", { ascending: true }),
    supabase.from("subscriptions").select("*, plans(*)").eq("business_id", businessId).order("created_at", { ascending: false }),
    supabase.from("payments").select("*").eq("business_id", businessId).order("created_at", { ascending: false }),
  ]);

  if (businessError) throw businessError;
  if (leadsError) throw leadsError;
  if (bookingsError) throw bookingsError;
  if (employeesError) throw employeesError;
  if (kpisError) throw kpisError;
  if (messagesError) throw messagesError;
  if (documentsError) throw documentsError;
  if (plansError) throw plansError;
  if (subscriptionsError) throw subscriptionsError;
  if (paymentsError) throw paymentsError;

  let business = businesses?.[0] ?? null;
  if (!business) {
    const { data: fallbackBusinesses, error: fallbackBusinessError } = await supabase
      .from("businesses")
      .select("*")
      .eq("owner_user_id", userId)
      .limit(1);

    if (fallbackBusinessError) throw fallbackBusinessError;
    business = fallbackBusinesses?.[0] ?? null;
  }

  if (!business) {
    throw new Error("No business workspace found for this account.");
  }

  return {
    userRow,
    business,
    leads: leads ?? [],
    bookings: bookings ?? [],
    employees: employees ?? [],
    kpis: kpis ?? [],
    messages: messages ?? [],
    documents: documents ?? [],
    plans: plans ?? [],
    subscriptions: subscriptions ?? [],
    payments: payments ?? [],
  };
}

function BillingStatusBadge({ status }) {
  const tone =
    status === "active"
      ? "bg-emerald-100 text-emerald-700"
      : status === "trialing"
        ? "bg-sky-100 text-sky-700"
        : status === "trial_expired"
          ? "bg-rose-100 text-rose-700"
        : status === "past_due"
          ? "bg-amber-100 text-amber-700"
          : "bg-slate-100 text-slate-700";
  return <Badge className={tone}>{status.replaceAll("_", " ")}</Badge>;
}

function Navbar({ onOpenAuth }) {
  const [open, setOpen] = useState(false);
  const navItems = [
    { label: "Tools", href: "#solutions" },
    { label: "How It Works", href: "#how" },
    { label: "AI Audit", href: "#audit" },
    { label: "Pricing", href: "#pricing" },
    { label: "Portal", href: "#portal" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/40 bg-white/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-md">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-slate-900">BlackRidge AI</div>
            <div className="text-xs text-slate-500">AI systems for local businesses</div>
          </div>
        </a>

        <nav className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => (
            <a key={item.label} href={item.href} className="text-sm font-medium text-slate-700 transition hover:text-slate-950">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Button variant="ghost" onClick={() => onOpenAuth("login")}>Log in</Button>
          <Button className="bg-sky-600 hover:bg-sky-700" onClick={() => onOpenAuth("signup")}>Sign up</Button>
        </div>

        <button
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
            {navItems.map((item) => (
              <a key={item.label} href={item.href} className="rounded-2xl px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50" onClick={() => setOpen(false)}>
                {item.label}
              </a>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={() => { setOpen(false); onOpenAuth("login"); }}>Log in</Button>
              <Button className="bg-sky-600 hover:bg-sky-700" onClick={() => { setOpen(false); onOpenAuth("signup"); }}>Sign up</Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function Hero({ onOpenAuth }) {
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(14,165,233,0.22),_transparent_28%),radial-gradient(circle_at_top_left,_rgba(59,130,246,0.18),_transparent_25%),linear-gradient(to_bottom,_#f8fcff,_#eef7ff_40%,_#ffffff)]" />
      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8 lg:pb-28 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <div>
            <Badge className="mb-5 bg-sky-100 px-4 py-1.5 text-sky-700">Built for local businesses that want more booked jobs and less admin</Badge>
            <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              AI that helps local businesses <span className="text-sky-600">answer faster, book more jobs, and cut admin work</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              BlackRidge AI installs practical systems like missed call recovery, lead follow-up, customer response, and owner dashboards.
              Then we keep them running with ongoing support.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button className="h-12 bg-slate-900 px-6 hover:bg-slate-800" onClick={() => onOpenAuth("signup")}>
                Get My AI Upgrade Plan <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
              <a href="#audit">
                <Button variant="outline" className="h-12 w-full px-6 sm:w-auto">Book a Demo</Button>
              </a>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Stat value="72 hrs" label="Typical setup window" />
              <Stat value="4" label="Core systems we install" />
              <Stat value="$200/mo" label="Ongoing consultant support" />
            </div>
          </div>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="relative">
            <div className="absolute -left-4 top-10 hidden h-28 w-28 rounded-full bg-sky-200/60 blur-2xl sm:block" />
            <Card className="relative overflow-hidden rounded-[2rem] border-white/70 bg-white/85 shadow-2xl backdrop-blur-xl">
              <CardContent className="p-5 sm:p-7">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">AI Operations Upgrade</div>
                    <div className="text-xs text-slate-500">Example service package for a local business</div>
                  </div>
                  <Badge className="bg-emerald-100 text-emerald-700">Live-ready</Badge>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl bg-slate-50 p-4">
                    <div className="text-xs text-slate-500">Potential admin time reduced</div>
                    <div className="mt-2 flex items-end gap-2">
                      <div className="text-3xl font-bold text-slate-950">12 hrs</div>
                      <div className="pb-1 text-sm text-slate-500">/ week</div>
                    </div>
                  </div>
                  <div className="rounded-3xl bg-sky-50 p-4">
                    <div className="text-xs text-slate-500">Lead response improvement</div>
                    <div className="mt-2 text-3xl font-bold text-slate-950">+68%</div>
                  </div>
                </div>
                <div className="mt-4 space-y-3">
                  {[
                    "Missed call recovery + scheduling",
                    "Lead follow-up system",
                    "Customer response assistant",
                    "Owner KPI dashboard",
                  ].map((item) => (
                    <div key={item} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-3">
                      <div className="text-sm font-semibold text-slate-900">{item}</div>
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function ProblemSection() {
  const items = [
    {
      title: "Recover missed calls and lost leads",
      text: "Stop letting missed calls, slow replies, and weak follow-up turn into lost revenue.",
      icon: Phone,
    },
    {
      title: "Cut admin without adding headcount",
      text: "Replace repetitive messages, paperwork, scheduling, and status chasing with practical systems.",
      icon: Clock3,
    },
    {
      title: "Give owners clear visibility",
      text: "See bookings, leads, follow-up, and key business numbers in one simple dashboard.",
      icon: BarChart3,
    },
  ];

  return (
    <section id="solutions" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <Badge className="bg-slate-100 px-4 py-1.5 text-slate-700">What we install</Badge>
        <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Real business systems local companies will actually pay for</h2>
        <p className="mt-4 text-base leading-7 text-slate-600">
          We do not sell generic AI. We install practical systems that help local businesses answer faster, book more jobs, and reduce manual work.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <CardContent className="p-7">
                <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-sky-100 text-sky-700">
                  <Icon className="h-7 w-7" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-slate-900">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{item.text}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {TOOL_CATALOG.map((item) => <ToolCard key={item.title} item={item} />)}
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { num: "01", title: "Business audit", text: "We find missed calls, slow follow-up, admin bottlenecks, and the places money is leaking." },
    { num: "02", title: "Upgrade plan", text: "You get a practical system map showing what to install first and what it should improve." },
    { num: "03", title: "Done-for-you setup", text: "We install the tools, connect the workflows, and make the system usable for the client." },
    { num: "04", title: "Ongoing support", text: "After the upgrade, clients stay on a monthly consultant fee so the tools stay live and supported." },
  ];

  return (
    <section id="how" className="bg-slate-950 py-16 text-white sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <Badge className="bg-white/10 px-4 py-1.5 text-sky-200">How it works</Badge>
          <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Simple process. Clear outcomes. Ongoing support.</h2>
          <p className="mt-4 text-base leading-7 text-slate-300">
            This is built like a service business, not a generic software toy. We install what matters and keep it running.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {steps.map((step) => (
            <Card key={step.num} className="border-white/10 bg-white/5 text-white shadow-lg backdrop-blur">
              <CardContent className="p-6">
                <div className="text-sm font-bold text-sky-300">{step.num}</div>
                <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-300">{step.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function AuditCalculator({ onOpenAuth }) {
  const [form, setForm] = useState({
    industry: "Cleaning",
    employees: 5,
    callsPerWeek: 20,
    hoursAdmin: 10,
    problems: ["Missed calls", "No lead follow-up"],
    customProblem: "",
  });

  const toggleProblem = (value) => {
    setForm((prev) => ({
      ...prev,
      problems: prev.problems.includes(value) ? prev.problems.filter((item) => item !== value) : [...prev.problems, value],
    }));
  };

  const results = useMemo(() => {
    const hasProblemInput = form.problems.length > 0 || form.customProblem.trim().length > 0;

    if (!hasProblemInput) {
      return {
        timeSaved: 0,
        moneySaved: 0,
        score: 0,
        suggestions: [],
      };
    }

    const timeSaved = Math.round(form.hoursAdmin * 0.35 + form.callsPerWeek * 0.1 + form.employees * 0.4 + form.problems.length * 0.8);
    const moneySaved = timeSaved * 22 * 4;
    const score = Math.min(98, 42 + form.problems.length * 7 + Math.round(form.hoursAdmin * 1.4) + (form.customProblem.trim() ? 4 : 0));
    const suggestions = [
      form.problems.includes("Missed calls") && "AI scheduling + missed call recovery tied to an owner or manager workflow",
      form.problems.includes("No lead follow-up") && "Voice-based lead follow-up using approved business voice messaging",
      form.problems.includes("Messy employee tracking") && "Team visibility board for simple check-ins, task progress, and manager visibility",
      form.problems.includes("No dashboard / reporting") && "Owner KPI dashboard with jobs, leads, and team activity",
      form.problems.includes("Manual scheduling") && "Phone-friendly scheduling assistant with callbacks and appointment routing",
      form.problems.includes("Too much paperwork") && "Paperwork automation with summaries, forms, and reminders",
      form.problems.includes("Slow customer response times") && "Customer response assistant for intake, routing, and FAQs",
    ].filter(Boolean);
    return { timeSaved, moneySaved, score, suggestions };
  }, [form]);

  return (
    <section id="audit" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div>
          <Badge className="bg-sky-100 px-4 py-1.5 text-sky-700">Free AI audit</Badge>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Let them describe the problem. Then turn it into a paid AI plan.</h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            This works like an AI strategist page. They pick pain points, describe the main problem, and get tool ideas back.
          </p>

          <Card className="mt-6">
            <CardContent className="space-y-5 p-6">
              <div>
                <Label>Industry</Label>
                <select value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className="mt-2 h-11 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm outline-none">
                  {INDUSTRIES.map((industry) => <option key={industry}>{industry}</option>)}
                </select>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div><Label>Employees</Label><Input type="number" min="1" value={form.employees} onChange={(e) => setForm({ ...form, employees: Number(e.target.value) || 1 })} className="mt-2" /></div>
                <div><Label>Calls / leads per week</Label><Input type="number" min="0" value={form.callsPerWeek} onChange={(e) => setForm({ ...form, callsPerWeek: Number(e.target.value) || 0 })} className="mt-2" /></div>
              </div>

              <div><Label>Hours spent on admin each week</Label><Input type="number" min="0" value={form.hoursAdmin} onChange={(e) => setForm({ ...form, hoursAdmin: Number(e.target.value) || 0 })} className="mt-2" /></div>

              <div>
                <Label>Biggest problems</Label>
                <div className="mt-3 flex flex-wrap gap-2">
                  {PROBLEMS.map((problem) => (
                    <button
                      key={problem}
                      type="button"
                      onClick={() => toggleProblem(problem)}
                      className={cls(
                        "rounded-full border px-3 py-2 text-sm transition",
                        form.problems.includes(problem) ? "border-sky-600 bg-sky-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      )}
                    >
                      {problem}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <Label>Main business problem</Label>
                  <span className="text-xs text-slate-500">{form.customProblem.length}/500</span>
                </div>
                <Textarea value={form.customProblem} onChange={(e) => setForm({ ...form, customProblem: e.target.value.slice(0, 500) })} className="mt-2 min-h-[140px]" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-slate-950 text-white shadow-2xl">
          <CardContent className="p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-300">Opportunity score</div>
                <div className="mt-2 text-5xl font-black">{results.score}</div>
              </div>
              <div className="rounded-3xl bg-white/10 p-4 text-sky-300"><Wand2 className="h-8 w-8" /></div>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-white/5 p-5"><div className="text-sm text-slate-300">Estimated time saved</div><div className="mt-2 text-3xl font-bold">{results.timeSaved} hrs / month</div></div>
              <div className="rounded-3xl bg-sky-500/15 p-5"><div className="text-sm text-slate-300">Estimated monthly value</div><div className="mt-2 text-3xl font-bold">{currency(results.moneySaved)}</div></div>
            </div>
            <div className="mt-7 space-y-3">
              {results.suggestions.length > 0 ? (
                results.suggestions.map((item) => (
                  <div key={item} className="flex items-center justify-between gap-3 rounded-2xl bg-white/5 p-4">
                    <div className="text-sm font-medium text-white">{item}</div>
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-4 text-sm text-slate-300">
                  Select at least one business problem or describe the main issue to generate an estimate.
                </div>
              )}
            </div>

            <div className="mt-7 rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="text-sm font-semibold text-white">Next step</div>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                {results.suggestions.length > 0
                  ? "Turn this audit into a real implementation plan, then start a 14-day trial on the package that fits."
                  : "Choose at least one problem to unlock recommended tools, then move into a real implementation plan."}
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <Button
                  className="h-12 bg-sky-600 hover:bg-sky-700"
                  onClick={() => onOpenAuth("signup")}
                  disabled={results.suggestions.length === 0}
                >
                  Start 14-Day Trial
                </Button>
                <a href="#pricing" className="w-full sm:w-auto">
                  <Button variant="outline" className="h-12 w-full border-white/20 bg-transparent text-white hover:bg-white/10">
                    See Matching Plans
                  </Button>
                </a>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function Pricing() {
  const plans = [
    {
      name: "Starter",
      price: "From $399 setup",
      text: "Best for one practical tool like AI scheduling, missed-call recovery, or a customer response assistant.",
      features: ["1 installed tool", "$149/month support", "Basic client portal access", "14-day trial before paid activation"],
      featured: false,
    },
    {
      name: "Growth",
      price: "From $999 setup",
      text: "Best for local businesses that want two or three systems working together without full custom software pricing.",
      features: ["2-3 installed tools", "$399/month managed support", "Dashboard + workflow setup", "Most competitive for local service businesses"],
      featured: true,
    },
    {
      name: "Pro",
      price: "From $2,500 setup",
      text: "For businesses ready for a larger automation system with deeper support, reporting, and optimization.",
      features: ["4-6 installed tools", "$899/month support", "Advanced automations", "Custom rollout + priority support"],
      featured: false,
    },
  ];

  return (
    <section id="pricing" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <Badge className="bg-slate-100 px-4 py-1.5 text-slate-700">Pricing</Badge>
        <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Competitive pricing for real local-business automation</h2>
        <p className="mt-4 text-base leading-7 text-slate-600">
          Charge an upfront setup fee to install the system, then a monthly support plan to keep the AI tools active, maintained, and improving.
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.name} className={cls(plan.featured ? "border-sky-300 bg-slate-950 text-white" : "bg-white")}>
            <CardContent className="p-7">
              {plan.featured && <Badge className="bg-sky-500 text-white">Most Popular</Badge>}
              <h3 className="mt-3 text-2xl font-bold">{plan.name}</h3>
              <div className="mt-4 text-4xl font-black">{plan.price}</div>
              <p className={cls("mt-3 text-sm leading-6", plan.featured ? "text-slate-300" : "text-slate-600")}>{plan.text}</p>
              <div className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-3 text-sm">
                    <CheckCircle2 className={cls("h-4 w-4", plan.featured ? "text-sky-300" : "text-emerald-500")} />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 rounded-[2rem] border border-slate-200 bg-slate-50 p-6">
        <div className="text-sm font-semibold uppercase tracking-wide text-slate-700">Simple pricing rule</div>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <div className="text-base font-bold text-slate-950">1 Tool</div>
            <div className="mt-2 text-sm text-slate-600">$399-$699 setup</div>
            <div className="text-sm text-slate-600">$149-$249/month</div>
          </div>
          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <div className="text-base font-bold text-slate-950">2-3 Tools</div>
            <div className="mt-2 text-sm text-slate-600">$999-$1,500 setup</div>
            <div className="text-sm text-slate-600">$399-$599/month</div>
          </div>
          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <div className="text-base font-bold text-slate-950">4-6 Tools</div>
            <div className="mt-2 text-sm text-slate-600">$2,500-$4,000 setup</div>
            <div className="text-sm text-slate-600">$899-$1,200/month</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PortalPreview({ onOpenAuth }) {
  return (
    <section id="portal" className="bg-gradient-to-b from-sky-50 to-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <Badge className="bg-white px-4 py-1.5 text-slate-700 shadow-sm">Client portal</Badge>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Give clients one place to see what you installed and what they’re paying for</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Owners can log in, review their systems, track status, and stay on a simple monthly consultant plan to keep everything running.
            </p>

            <div className="mt-6 space-y-4">
              {[
                "Secure sign up and login",
                "Review installed systems and upgrade plans",
                "Track implementation and support status",
                "See billing and consultant retainer details",
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-500" />
                  <div className="text-sm text-slate-700">{item}</div>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button className="h-12 bg-slate-900 hover:bg-slate-800" onClick={() => onOpenAuth("signup")}>Create Account</Button>
              <Button variant="outline" className="h-12" onClick={() => onOpenAuth("login")}>Client Login</Button>
            </div>
          </div>

            <Card className="border-white bg-white shadow-2xl">
              <CardContent className="p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">Client Portal Dashboard</div>
                    <div className="text-xs text-slate-500">Responsive preview</div>
                  </div>
                <Badge className="bg-emerald-100 text-emerald-700">Growth plan active</Badge>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-50 p-4">
                  <div className="text-xs text-slate-500">Estimated monthly value</div>
                  <div className="mt-2 text-2xl font-bold text-slate-950">$1,240</div>
                </div>
                <div className="rounded-3xl bg-sky-50 p-4">
                  <div className="text-xs text-slate-500">Managed support plan</div>
                  <div className="mt-2 text-2xl font-bold text-slate-950">From $399/mo</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <div className="text-base font-bold text-slate-900">BlackRidge AI</div>
          <div className="text-sm text-slate-500">AI operations upgrades for local businesses.</div>
        </div>
        <div className="flex flex-wrap gap-5 text-sm text-slate-600">
          <a href="#solutions" className="hover:text-slate-950">Tools</a>
          <a href="#how" className="hover:text-slate-950">How It Works</a>
          <a href="#audit" className="hover:text-slate-950">AI Audit</a>
          <a href="#pricing" className="hover:text-slate-950">Pricing</a>
          <a href="#portal" className="hover:text-slate-950">Portal</a>
        </div>
      </div>
    </footer>
  );
}

function AuthModal({ open, mode, onClose, onAuthed }) {
  const [tab, setTab] = useState(mode || "login");
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [signupData, setSignupData] = useState({ name: "", business: "", industry: "Cleaning", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (mode) setTab(mode);
  }, [mode]);

  useEffect(() => {
    if (!open) setMessage("");
  }, [open]);

  if (!open) return null;

  const handleSignup = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.signUp({
        email: signupData.email,
        password: signupData.password,
        options: {
          data: {
            full_name: signupData.name,
            business_name: signupData.business,
            industry: signupData.industry,
          },
        },
      });

      if (error) throw error;
      setMessage("Account created. If email confirmation is enabled in Supabase, confirm your email and then log in.");
      onAuthed();
    } catch (error) {
      setMessage(error.message || "Signup failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginData.email,
        password: loginData.password,
      });

      if (error) throw error;
      onAuthed();
    } catch (error) {
      setMessage(error.message || "Login failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-[2rem] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <div className="text-lg font-bold text-slate-950">Welcome to BlackRidge AI</div>
            <div className="text-sm text-slate-500">Sign up or log in to access the portal</div>
          </div>
          <button onClick={onClose} className="rounded-2xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <div className="grid w-full grid-cols-2 rounded-2xl bg-slate-100 p-1">
            <button className={cls("rounded-2xl px-3 py-2 text-sm", tab === "login" && "bg-white shadow")} onClick={() => setTab("login")}>Log in</button>
            <button className={cls("rounded-2xl px-3 py-2 text-sm", tab === "signup" && "bg-white shadow")} onClick={() => setTab("signup")}>Sign up</button>
          </div>

          {tab === "login" ? (
            <form className="mt-5 space-y-4" onSubmit={handleLogin}>
              <div>
                <Label>Email</Label>
                <div className="relative mt-2">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input type="email" required value={loginData.email} onChange={(e) => setLoginData({ ...loginData, email: e.target.value })} className="pl-10" />
                </div>
              </div>
              <div>
                <Label>Password</Label>
                <div className="relative mt-2">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input type="password" required value={loginData.password} onChange={(e) => setLoginData({ ...loginData, password: e.target.value })} className="pl-10" />
                </div>
              </div>
              <Button type="submit" className="h-12 w-full bg-slate-900 hover:bg-slate-800" disabled={busy}>
                {busy ? "Logging in..." : "Log In"}
              </Button>
            </form>
          ) : (
            <form className="mt-5 space-y-4" onSubmit={handleSignup}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Your name</Label>
                  <div className="relative mt-2">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input required value={signupData.name} onChange={(e) => setSignupData({ ...signupData, name: e.target.value })} className="pl-10" />
                  </div>
                </div>
                <div>
                  <Label>Business</Label>
                  <div className="relative mt-2">
                    <Briefcase className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input required value={signupData.business} onChange={(e) => setSignupData({ ...signupData, business: e.target.value })} className="pl-10" />
                  </div>
                </div>
              </div>
              <div>
                <Label>Industry</Label>
                <select value={signupData.industry} onChange={(e) => setSignupData({ ...signupData, industry: e.target.value })} className="mt-2 h-11 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm outline-none">
                  {INDUSTRIES.map((industry) => <option key={industry}>{industry}</option>)}
                </select>
              </div>
              <div>
                <Label>Email</Label>
                <div className="relative mt-2">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input type="email" required value={signupData.email} onChange={(e) => setSignupData({ ...signupData, email: e.target.value })} className="pl-10" />
                </div>
              </div>
              <div>
                <Label>Password</Label>
                <div className="relative mt-2">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input type="password" minLength={8} required value={signupData.password} onChange={(e) => setSignupData({ ...signupData, password: e.target.value })} className="pl-10" />
                </div>
              </div>
              <Button type="submit" className="h-12 w-full bg-sky-600 hover:bg-sky-700" disabled={busy}>
                {busy ? "Creating Account..." : "Create Account"}
              </Button>
            </form>
          )}

          {message && <div className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{message}</div>}
        </div>
      </div>
    </div>
  );
}

function ClientPortal({ session, workspace, onReload, onLogout }) {
  const business = workspace.business;
  const currentUser = workspace.userRow;
  const [view, setView] = useState("portal");
  const [saving, setSaving] = useState("");
  const [selectedTools, setSelectedTools] = useState(business.selected_tools ?? []);
  const [notes, setNotes] = useState(business.notes ?? "");
  const [schedulingSettings, setSchedulingSettings] = useState(business.scheduling_settings ?? DEFAULT_SCHEDULING_SETTINGS);
  const [voiceSettings, setVoiceSettings] = useState(business.voice_settings ?? DEFAULT_VOICE_SETTINGS);
  const [responseSettings, setResponseSettings] = useState(business.response_settings ?? DEFAULT_RESPONSE_SETTINGS);
  const [appointment, setAppointment] = useState({ date: "", time: "", phone: "", notes: "" });
  const [bookingForm, setBookingForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    date: "",
    time: "",
    serviceType: "Consultation",
    notes: "",
  });
  const [leadForm, setLeadForm] = useState({
    leadName: "",
    leadPhone: "",
    leadEmail: "",
    serviceInterest: "Estimate Request",
    source: "Website",
    painPoint: "",
  });
  const [employeeForm, setEmployeeForm] = useState({
    employeeName: "",
    role: "Technician",
    location: "Main Office",
    status: "On Shift",
    currentTask: "",
    priority: "Normal",
    notes: "",
  });
  const [kpiForm, setKpiForm] = useState({
    label: "Revenue",
    actual: "",
    goal: "",
    unit: "$",
    trend: "",
    period: "Today",
  });
  const [responseForm, setResponseForm] = useState({
    customerName: "",
    channel: "Website Chat",
    subject: "General Question",
    message: "",
  });
  const [docForm, setDocForm] = useState({
    docType: "Estimate",
    clientName: "",
    service: "",
    price: "",
    notes: "",
  });

  useEffect(() => setSelectedTools(business.selected_tools ?? []), [business.selected_tools]);
  useEffect(() => setNotes(business.notes ?? ""), [business.notes]);
  useEffect(() => setSchedulingSettings(business.scheduling_settings ?? DEFAULT_SCHEDULING_SETTINGS), [business.scheduling_settings]);
  useEffect(() => setVoiceSettings(business.voice_settings ?? DEFAULT_VOICE_SETTINGS), [business.voice_settings]);
  useEffect(() => setResponseSettings(business.response_settings ?? DEFAULT_RESPONSE_SETTINGS), [business.response_settings]);

  const bookings = workspace.bookings;
  const leads = workspace.leads;
  const employees = workspace.employees;
  const kpis = workspace.kpis;
  const messages = workspace.messages;
  const documents = workspace.documents;
  const plans = workspace.plans;
  const subscriptions = workspace.subscriptions;
  const payments = workspace.payments;
  const currentSubscription = subscriptions[0] ?? null;
  const subscriptionState = getSubscriptionState(currentSubscription);
  const selectedPlan = currentSubscription?.plans ?? null;
  const premiumViews = new Set(["cart", "appointment", "scheduler", "voice", "employees", "kpi", "response", "docs"]);
  const canUsePremium = subscriptionState.isActive;

  const total = selectedTools.reduce((sum, title) => sum + (TOOL_CATALOG.find((item) => item.title === title)?.price || 0), 0);
  const setupTotal = total + (selectedPlan?.setup_fee || 0);
  const monthlyTotal = selectedPlan?.price_monthly || 0;

  useEffect(() => {
    if (!canUsePremium && premiumViews.has(view)) {
      setView("billing");
    }
  }, [canUsePremium, view]);

  const employeeStats = {
    total: employees.length,
    active: employees.filter((employee) => employee.status === "On Shift" || employee.status === "In Field").length,
    needsHelp: employees.filter((employee) => employee.status === "Needs Help").length,
  };

  const responseStats = {
    total: messages.length,
    autoReplied: messages.filter((item) => item.status === "Auto-Replied").length,
    needsHuman: messages.filter((item) => item.status === "Needs Human").length,
    resolved: messages.filter((item) => item.status === "Resolved").length,
  };

  const kpiSummary = {
    revenue: kpis.find((item) => item.label === "Revenue")?.actual || 0,
    leads: kpis.find((item) => item.label === "New Leads")?.actual || leads.length,
    bookings: kpis.find((item) => item.label === "Bookings")?.actual || bookings.length,
    response: kpis.find((item) => item.label === "Response Rate")?.actual || 0,
  };

  const updateBusinessFields = async (patch, successKey) => {
    setSaving(successKey);
    const { error } = await supabase.from("businesses").update(patch).eq("id", business.id);
    setSaving("");
    if (error) throw error;
    await onReload();
  };

  const saveBusinessConfig = async () => {
    await updateBusinessFields(
      {
        selected_tools: selectedTools,
        notes,
        scheduling_settings: schedulingSettings,
        voice_settings: voiceSettings,
        response_settings: responseSettings,
      },
      "business"
    );
  };

  const startSquareCheckout = async () => {
    if (!currentSubscription?.id) {
      window.alert("Select a billing plan first.");
      setView("billing");
      return;
    }

    setSaving("square-checkout");
    try {
      const response = await fetch("/api/square/create-checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subscriptionId: currentSubscription.id,
          accessToken: session.access_token,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Could not create Square checkout.");
      }

      if (!payload.url) {
        throw new Error("Square checkout did not return a hosted URL.");
      }

      window.location.href = payload.url;
    } catch (error) {
      window.alert(error.message || "Could not start Square checkout.");
    } finally {
      setSaving("");
    }
  };

  const toggleTool = (title) => {
    setSelectedTools((prev) => (prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]));
  };

  const updateBusinessHours = (dayKey, field, value) => {
    setSchedulingSettings((prev) => ({
      ...prev,
      businessHours: {
        ...prev.businessHours,
        [dayKey]: {
          ...prev.businessHours[dayKey],
          [field]: value,
        },
      },
    }));
  };

  const availableDayConfig = bookingForm.date
    ? schedulingSettings.businessHours[new Date(`${bookingForm.date}T12:00:00`).toLocaleDateString("en-US", { weekday: "long" }).toLowerCase()]
    : null;

  const availableSlots = useMemo(() => {
    if (!availableDayConfig || !availableDayConfig.enabled) return [];
    const [startHour, startMin] = availableDayConfig.start.split(":").map(Number);
    const [endHour, endMin] = availableDayConfig.end.split(":").map(Number);
    const startTotal = startHour * 60 + startMin;
    const endTotal = endHour * 60 + endMin;
    const slots = [];
    for (let mins = startTotal; mins + schedulingSettings.appointmentLength <= endTotal; mins += schedulingSettings.appointmentLength) {
      slots.push(`${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`);
    }
    return slots;
  }, [availableDayConfig, schedulingSettings.appointmentLength]);

  const saveAppointmentRequest = async () => {
    if (!appointment.date || !appointment.time) return;
    setSaving("appointment");
    const { error } = await supabase.from("bookings").insert({
      business_id: business.id,
      customer_name: business.name,
      customer_phone: appointment.phone,
      customer_email: session.user.email,
      service_type: "Owner Setup Call",
      booking_date: appointment.date,
      booking_time: appointment.time,
      notes: appointment.notes,
      status: "Requested",
    });
    setSaving("");
    if (error) throw error;
    setAppointment({ date: "", time: "", phone: "", notes: "" });
    await onReload();
  };

  const saveBooking = async () => {
    if (!bookingForm.customerName || !bookingForm.date || !bookingForm.time) return;
    setSaving("booking");
    const { error } = await supabase.from("bookings").insert({
      business_id: business.id,
      customer_name: bookingForm.customerName,
      customer_phone: bookingForm.customerPhone,
      customer_email: bookingForm.customerEmail,
      service_type: bookingForm.serviceType,
      booking_date: bookingForm.date,
      booking_time: bookingForm.time,
      notes: bookingForm.notes,
      status: "Booked",
      routed_to:
        schedulingSettings.routingMode === "manager_phone"
          ? schedulingSettings.managerPhone || "Manager phone"
          : schedulingSettings.managerEmail || "Manager email",
    });
    setSaving("");
    if (error) throw error;
    setBookingForm({
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      date: "",
      time: "",
      serviceType: "Consultation",
      notes: "",
    });
    await onReload();
  };

  const saveLead = async () => {
    if (!leadForm.leadName || !leadForm.leadPhone) return;
    setSaving("lead");
    const { error } = await supabase.from("leads").insert({
      business_id: business.id,
      lead_name: leadForm.leadName,
      lead_phone: leadForm.leadPhone,
      lead_email: leadForm.leadEmail,
      service_interest: leadForm.serviceInterest,
      source: leadForm.source,
      pain_point: leadForm.painPoint,
      stage: "New Lead",
      last_touch: "Lead added to follow-up queue",
    });
    setSaving("");
    if (error) throw error;
    setLeadForm({
      leadName: "",
      leadPhone: "",
      leadEmail: "",
      serviceInterest: "Estimate Request",
      source: "Website",
      painPoint: "",
    });
    await onReload();
  };

  const updateLeadStage = async (leadId, nextStage) => {
    const { error } = await supabase.from("leads").update({ stage: nextStage, last_touch: `Stage updated to ${nextStage}` }).eq("id", leadId);
    if (error) throw error;
    await onReload();
  };

  const saveEmployee = async () => {
    if (!employeeForm.employeeName || !employeeForm.currentTask) return;
    setSaving("employee");
    const { error } = await supabase.from("employees").insert({
      business_id: business.id,
      employee_name: employeeForm.employeeName,
      role: employeeForm.role,
      location: employeeForm.location,
      status: employeeForm.status,
      current_task: employeeForm.currentTask,
      priority: employeeForm.priority,
      notes: employeeForm.notes,
    });
    setSaving("");
    if (error) throw error;
    setEmployeeForm({
      employeeName: "",
      role: "Technician",
      location: "Main Office",
      status: "On Shift",
      currentTask: "",
      priority: "Normal",
      notes: "",
    });
    await onReload();
  };

  const updateEmployeeStatus = async (employeeId, status) => {
    const { error } = await supabase.from("employees").update({ status }).eq("id", employeeId);
    if (error) throw error;
    await onReload();
  };

  const saveKpi = async () => {
    if (!kpiForm.label || kpiForm.actual === "" || kpiForm.goal === "") return;
    setSaving("kpi");
    const { error } = await supabase.from("kpis").insert({
      business_id: business.id,
      label: kpiForm.label,
      actual: Number(kpiForm.actual),
      goal: Number(kpiForm.goal),
      unit: kpiForm.unit,
      trend: kpiForm.trend || "—",
      period: kpiForm.period,
    });
    setSaving("");
    if (error) throw error;
    setKpiForm({ label: "Revenue", actual: "", goal: "", unit: "$", trend: "", period: "Today" });
    await onReload();
  };

  const generateAutoReply = (message, subject) => {
    const lower = `${subject} ${message}`.toLowerCase();
    if (lower.includes("price") || lower.includes("quote")) {
      return "Thanks for reaching out. Pricing depends on the scope of work, and we can get you a quick estimate with a few details.";
    }
    if (lower.includes("schedule") || lower.includes("book")) {
      return "Thanks for reaching out. Share the day and time that works best, and we'll help you lock it in.";
    }
    return responseSettings.afterHoursReply;
  };

  const saveMessage = async () => {
    if (!responseForm.customerName || !responseForm.message) return;
    setSaving("message");
    const { error } = await supabase.from("messages").insert({
      business_id: business.id,
      customer_name: responseForm.customerName,
      channel: responseForm.channel,
      subject: responseForm.subject,
      body: responseForm.message,
      status: responseSettings.autoReplyEnabled ? "Auto-Replied" : "New",
      ai_reply: generateAutoReply(responseForm.message, responseForm.subject),
    });
    setSaving("");
    if (error) throw error;
    setResponseForm({
      customerName: "",
      channel: "Website Chat",
      subject: "General Question",
      message: "",
    });
    await onReload();
  };

  const updateMessageStatus = async (messageId, status) => {
    const { error } = await supabase.from("messages").update({ status }).eq("id", messageId);
    if (error) throw error;
    await onReload();
  };

  const saveDocument = async () => {
    if (!docForm.clientName || !docForm.service) return;
    setSaving("document");
    const { error } = await supabase.from("documents").insert({
      business_id: business.id,
      doc_type: docForm.docType,
      client_name: docForm.clientName,
      service: docForm.service,
      price: docForm.price,
      notes: docForm.notes,
    });
    setSaving("");
    if (error) throw error;
    setDocForm({ docType: "Estimate", clientName: "", service: "", price: "", notes: "" });
    await onReload();
  };

  const generateDocPreview = (doc) =>
    `${doc.docType} for ${doc.clientName || "Client"}\nService: ${doc.service || "Service"}\nPrice: ${doc.price || "TBD"}\nNotes: ${doc.notes || "N/A"}`;

  const generateVoiceScript = (lead) =>
    `${voiceSettings.openingLine} Hi ${lead.lead_name || lead.leadName || "there"}, I wanted to follow up about your ${(lead.service_interest || lead.serviceInterest || "inquiry").toLowerCase()}. ${lead.pain_point || lead.painPoint ? `You mentioned: ${lead.pain_point || lead.painPoint}. ` : ""}${voiceSettings.followupGoal}`;

  const headerTabs = [
    ["portal", "Portal"],
    ["billing", "Billing"],
    ["cart", `Cart (${selectedTools.length})`],
    ["appointment", "Appointment"],
    ["scheduler", "Scheduling Assistant"],
    ["voice", "Voice Follow-Up"],
    ["employees", "Team Visibility"],
    ["kpi", "Owner KPI Dashboard"],
    ["response", "Customer Response"],
    ["docs", "Paperwork"],
  ];

  const handleViewChange = (nextView) => {
    if (!canUsePremium && premiumViews.has(nextView)) {
      setView("billing");
      return;
    }
    setView(nextView);
  };

  return (
    <section className="min-h-screen bg-[linear-gradient(to_bottom,_#f8fcff,_#ffffff)]">
      <div className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <div className="text-sm text-slate-500">Logged in as</div>
            <div className="text-xl font-bold text-slate-950">{currentUser.full_name} · {business.name}</div>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={saveBusinessConfig} disabled={saving === "business"}>{saving === "business" ? "Saving..." : "Save Settings"}</Button>
            <Button className="bg-slate-900 hover:bg-slate-800" onClick={onLogout}>Log out</Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-2xl font-bold text-slate-950">Client Portal</div>
            <div className="text-sm text-slate-500">Real backend connected through Supabase for auth and workspace data.</div>
          </div>
          <div className="flex flex-wrap gap-3">
            {headerTabs.map(([key, label]) => (
              <Button key={key} variant={view === key ? "default" : "outline"} onClick={() => handleViewChange(key)}>
                {label}
              </Button>
            ))}
          </div>
        </div>

        {view === "portal" && (
          <div className="grid gap-6 xl:grid-cols-[0.72fr_0.28fr]">
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <Stat value={currency(total)} label="Selected tool value" />
                <Stat value={String(leads.length)} label="Leads in workspace" />
                <Stat value={String(bookings.length)} label="Bookings in workspace" />
              </div>

              <Card className="border-sky-200 bg-sky-50">
                <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-sm font-semibold text-sky-700">Billing status</div>
                    <div className="mt-2 text-xl font-bold text-slate-950">
                      {currentSubscription?.plans?.name || "No active plan yet"}
                    </div>
                    <div className="mt-1 text-sm text-slate-600">
                      {subscriptionState.isTrial
                        ? `14-day trial active. ${subscriptionState.daysLeft} day${subscriptionState.daysLeft === 1 ? "" : "s"} left before the selected plan must be paid or the AI tools will stop working.`
                        : subscriptionState.isExpired
                          ? "Trial expired. Payment is now required or the AI tools stay turned off."
                          : currentSubscription
                            ? `Current status: ${subscriptionState.label.replaceAll("_", " ")}`
                            : "Choose a plan to start a 14-day trial, then move into paid service delivery."}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {currentSubscription ? <BillingStatusBadge status={currentSubscription.status} /> : null}
                    <Button className="bg-sky-600 hover:bg-sky-700" onClick={() => setView("billing")}>
                      Open Billing
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-lg font-bold text-slate-950">Choose tools for your business</div>
                      <div className="mt-1 text-sm text-slate-500">Selections save to your business record in Supabase.</div>
                    </div>
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {TOOL_CATALOG.map((tool) => (
                      <button
                        key={tool.title}
                        type="button"
                        onClick={() => toggleTool(tool.title)}
                        className={cls(
                          "rounded-3xl border p-4 text-left transition",
                          selectedTools.includes(tool.title) ? "border-sky-600 bg-sky-50" : "border-slate-200 bg-white hover:border-slate-300"
                        )}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="text-sm font-semibold text-slate-900">{tool.title}</div>
                            <div className="mt-1 text-xs font-medium text-sky-700">Starting at {currency(tool.price)}</div>
                          </div>
                          {selectedTools.includes(tool.title) && <CheckCircle2 className="h-5 w-5 shrink-0 text-sky-600" />}
                        </div>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="bg-slate-950 text-white shadow-lg">
                <CardContent className="p-6">
                  <div className="text-lg font-bold">Business Notes</div>
                  <div className="mt-1 text-sm text-slate-300">Saved directly to your business row.</div>
                  <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-4 min-h-[180px] border-white/10 bg-white/5 text-white placeholder:text-slate-400" />
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {view === "billing" && (
          <div className="grid gap-6 xl:grid-cols-[0.62fr_0.38fr]">
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-xl font-bold text-slate-950">Billing & Plans</div>
                    <div className="mt-1 text-sm text-slate-500">
                      Start with a 14-day free trial. After that, the selected plan must be paid or the AI tools stop working.
                    </div>
                  </div>
                  {currentSubscription ? <BillingStatusBadge status={subscriptionState.label} /> : <Badge className="bg-slate-100 text-slate-700">inactive</Badge>}
                </div>

                {subscriptionState.isExpired ? (
                  <div className="mt-6 rounded-[1.75rem] border border-rose-200 bg-rose-50 p-5">
                    <div className="text-sm font-semibold uppercase tracking-wide text-rose-700">Trial Ended</div>
                    <div className="mt-2 text-xl font-black text-slate-950">Payment is now required to keep the tools on</div>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      The selected tools stay locked until the client pays for the selected plan. Without payment, the AI tools stay off.
                    </p>
                  </div>
                ) : null}

                <div className="mt-6 rounded-[1.75rem] border border-sky-200 bg-sky-50 p-5">
                  <div className="text-sm font-semibold uppercase tracking-wide text-sky-700">Recommended Growth Plan</div>
                  <div className="mt-2 text-2xl font-black text-slate-950">From $999 setup + $399/month</div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    This is the most competitive sweet spot for local businesses that need two or three tools working together.
                    Every selected plan starts with a 14-day trial first.
                  </p>
                </div>

                <div className="mt-6 grid gap-4 lg:grid-cols-3">
                  {plans.map((plan) => {
                    const isCurrent = currentSubscription?.plan_id === plan.id;
                    return (
                      <div
                        key={plan.id}
                        className={cls(
                          "rounded-[1.75rem] border p-5 shadow-sm",
                          isCurrent ? "border-sky-300 bg-sky-50" : "border-slate-200 bg-white"
                        )}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="text-lg font-bold text-slate-950">{plan.name}</div>
                          {isCurrent ? <Badge className="bg-sky-600 text-white">Current</Badge> : null}
                        </div>
                        <div className="mt-3 text-3xl font-black text-slate-950">{currency(plan.price_monthly)}</div>
                        <div className="text-sm text-slate-500">per month</div>
                        <div className="mt-3 text-sm font-medium text-slate-700">Setup fee: {currency(plan.setup_fee)}</div>
                        {plan.code === "consultant-retainer" ? (
                          <div className="mt-2 rounded-2xl bg-slate-950 px-3 py-2 text-xs font-semibold text-white">
                            Best after the initial upgrade to keep tools live
                          </div>
                        ) : null}
                        <p className="mt-3 text-sm leading-6 text-slate-600">{plan.description}</p>
                        <Button
                          className={cls("mt-5 w-full", isCurrent ? "bg-slate-900 hover:bg-slate-800" : "bg-sky-600 hover:bg-sky-700")}
                          onClick={async () => {
                            setSaving(`plan-${plan.code}`);
                            const existing = currentSubscription;
                            if (existing) {
                              const { error } = await supabase
                                .from("subscriptions")
                                .update({
                                  plan_id: plan.id,
                                  status: "trialing",
                                  billing_provider: "square",
                                  square_checkout_id: `trial-${Date.now()}`,
                                  started_at: new Date().toISOString(),
                                  ends_at: addDays(new Date(), 14).toISOString(),
                                })
                                .eq("id", existing.id);
                              setSaving("");
                              if (error) throw error;
                            } else {
                              const { error } = await supabase.from("subscriptions").insert({
                                business_id: business.id,
                                plan_id: plan.id,
                                status: "trialing",
                                billing_provider: "square",
                                square_checkout_id: `trial-${Date.now()}`,
                                started_at: new Date().toISOString(),
                                ends_at: addDays(new Date(), 14).toISOString(),
                              });
                              setSaving("");
                              if (error) throw error;
                            }
                            await onReload();
                            setView("cart");
                          }}
                          disabled={saving === `plan-${plan.code}`}
                        >
                          {saving === `plan-${plan.code}` ? "Saving..." : isCurrent ? "Restart 14-Day Trial" : "Start 14-Day Trial"}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="bg-slate-950 text-white shadow-lg">
                <CardContent className="p-6">
                  <div className="text-xl font-bold">Current Billing State</div>
                  <div className="mt-4 space-y-4 text-sm text-slate-300">
                    <div className="rounded-2xl bg-white/5 p-4">
                      <div className="text-xs uppercase tracking-wide text-slate-400">Plan</div>
                      <div className="mt-2 text-white">{currentSubscription?.plans?.name || "No plan selected"}</div>
                    </div>
                    <div className="rounded-2xl bg-white/5 p-4">
                      <div className="text-xs uppercase tracking-wide text-slate-400">Status</div>
                      <div className="mt-2">{subscriptionState.label || "inactive"}</div>
                    </div>
                    <div className="rounded-2xl bg-white/5 p-4">
                      <div className="text-xs uppercase tracking-wide text-slate-400">Trial window</div>
                      <div className="mt-2">
                        {subscriptionState.isTrial && subscriptionState.endsAt
                          ? `${subscriptionState.daysLeft} day${subscriptionState.daysLeft === 1 ? "" : "s"} left`
                          : subscriptionState.isExpired
                            ? "Expired - payment required"
                            : currentSubscription?.ends_at
                              ? new Date(currentSubscription.ends_at).toLocaleDateString()
                              : "Not started"}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white/5 p-4">
                      <div className="text-xs uppercase tracking-wide text-slate-400">Provider</div>
                      <div className="mt-2">{currentSubscription?.billing_provider || "square"}</div>
                    </div>
                    <div className="rounded-2xl bg-white/5 p-4">
                      <div className="text-xs uppercase tracking-wide text-slate-400">Recommended pricing</div>
                      <div className="mt-2">Starter from $149/mo, Growth from $399/mo, Pro from $899/mo after setup.</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="text-lg font-bold text-slate-950">Payment History</div>
                  <div className="mt-4 space-y-3">
                    {payments.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
                        No payments recorded yet. Use the Square checkout button from the cart, then connect your Square webhook to sync live subscription changes back here.
                      </div>
                    ) : (
                      payments.map((payment) => (
                        <div key={payment.id} className="rounded-2xl border border-slate-200 p-4">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <div className="font-semibold text-slate-950">{currency(payment.amount)}</div>
                              <div className="mt-1 text-xs text-slate-500">{payment.payment_type}</div>
                            </div>
                            <Badge className="bg-slate-100 text-slate-700">{payment.status}</Badge>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {view === "cart" && (
          <div className="grid gap-6 lg:grid-cols-[0.68fr_0.32fr]">
            <Card>
              <CardContent className="p-6">
                <div className="text-xl font-bold text-slate-950">Your Tool Cart</div>
                <div className="mt-6 space-y-4">
                  {selectedPlan ? (
                    <div className="rounded-3xl border border-sky-200 bg-sky-50 p-5">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-base font-semibold text-slate-950">{selectedPlan.name}</div>
                          <div className="mt-1 text-sm text-slate-600">{selectedPlan.description}</div>
                          <div className="mt-2 flex flex-wrap gap-3 text-xs font-medium text-sky-700">
                            <span>After 14-day trial: {currency(selectedPlan.price_monthly)}/month</span>
                            <span>Setup fee: {currency(selectedPlan.setup_fee)}</span>
                          </div>
                        </div>
                        <Badge className="bg-sky-600 text-white">Billing Plan</Badge>
                      </div>
                    </div>
                  ) : null}

                  {selectedTools.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-slate-300 p-8 text-center text-slate-500">No tools selected yet.</div>
                  ) : (
                    selectedTools.map((title) => {
                      const tool = TOOL_CATALOG.find((item) => item.title === title);
                      return (
                        <div key={title} className="rounded-3xl border border-slate-200 p-5">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <div className="text-base font-semibold text-slate-950">{tool?.title}</div>
                              <div className="mt-1 text-sm text-slate-500">{tool?.desc}</div>
                            </div>
                            <div className="text-lg font-bold text-slate-950">{currency(tool?.price)}</div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-950 text-white shadow-lg">
              <CardContent className="p-6">
                <div className="text-xl font-bold">Order Summary</div>
                <div className="mt-5 flex items-center justify-between text-sm text-slate-300"><span>Selected tools</span><span>{selectedTools.length}</span></div>
                <div className="mt-3 flex items-center justify-between text-sm text-slate-300"><span>Tool setup total</span><span>{currency(total)}</span></div>
                <div className="mt-3 flex items-center justify-between text-sm text-slate-300"><span>Billing plan</span><span>{selectedPlan?.name || "None selected"}</span></div>
                <div className="mt-3 flex items-center justify-between text-sm text-slate-300"><span>Plan setup fee</span><span>{currency(selectedPlan?.setup_fee || 0)}</span></div>
                <div className="mt-3 flex items-center justify-between text-sm text-slate-300"><span>Monthly after trial</span><span>{currency(monthlyTotal)}</span></div>
                <div className="mt-5 border-t border-white/10 pt-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-300">One-time due now</span>
                    <span className="text-2xl font-black text-white">{currency(setupTotal)}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm text-slate-300">Starts after 14-day trial or the AI tools turn off</span>
                    <span className="text-2xl font-black text-white">{currency(monthlyTotal)}</span>
                  </div>
                </div>
                <div className="mt-6 space-y-3">
                  <Button
                    className="w-full bg-sky-600 hover:bg-sky-700"
                    onClick={startSquareCheckout}
                    disabled={!selectedPlan || saving === "square-checkout"}
                  >
                    {saving === "square-checkout" ? "Opening Square..." : "Continue to Square Checkout"}
                  </Button>
                  <div className="text-xs text-slate-400">
                    The recurring plan is sent to Square checkout. Setup fees can be collected separately by invoice until the combined flow is finalized.
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {view === "appointment" && (
          <div className="grid gap-6 lg:grid-cols-[0.62fr_0.38fr]">
            <Card>
              <CardContent className="p-6">
                <div className="text-xl font-bold text-slate-950">Book a Setup Appointment</div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div><Label>Date</Label><Input type="date" value={appointment.date} onChange={(e) => setAppointment({ ...appointment, date: e.target.value })} className="mt-2" /></div>
                  <div><Label>Time</Label><Input type="time" value={appointment.time} onChange={(e) => setAppointment({ ...appointment, time: e.target.value })} className="mt-2" /></div>
                </div>
                <div className="mt-4"><Label>Best phone number</Label><Input value={appointment.phone} onChange={(e) => setAppointment({ ...appointment, phone: e.target.value })} className="mt-2" /></div>
                <div className="mt-4"><Label>What do you want to discuss?</Label><Textarea value={appointment.notes} onChange={(e) => setAppointment({ ...appointment, notes: e.target.value })} className="mt-2 min-h-[140px]" /></div>
                <div className="mt-6"><Button className="bg-sky-600 hover:bg-sky-700" onClick={saveAppointmentRequest} disabled={saving === "appointment"}>{saving === "appointment" ? "Saving..." : "Save Appointment Request"}</Button></div>
              </CardContent>
            </Card>
            <Card className="bg-slate-950 text-white shadow-lg">
              <CardContent className="p-6">
                <div className="text-xl font-bold">Appointment Summary</div>
                <div className="mt-4 space-y-3 text-sm text-slate-300">
                  <div className="rounded-2xl bg-white/5 p-4">Selected tools: {selectedTools.join(", ") || "None selected"}</div>
                  <div className="rounded-2xl bg-white/5 p-4">Date: {appointment.date || "Not set"}</div>
                  <div className="rounded-2xl bg-white/5 p-4">Time: {appointment.time || "Not set"}</div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {view === "scheduler" && (
          <div className="grid gap-6 xl:grid-cols-[0.62fr_0.38fr]">
            <Card>
              <CardContent className="p-6">
                <div className="text-xl font-bold text-slate-950">AI Scheduling Assistant Setup</div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div><Label>Manager name</Label><Input value={schedulingSettings.managerName} onChange={(e) => setSchedulingSettings({ ...schedulingSettings, managerName: e.target.value })} className="mt-2" /></div>
                  <div><Label>Appointment length</Label><Input type="number" value={schedulingSettings.appointmentLength} onChange={(e) => setSchedulingSettings({ ...schedulingSettings, appointmentLength: Number(e.target.value) || 30 })} className="mt-2" /></div>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div><Label>Manager phone</Label><Input value={schedulingSettings.managerPhone} onChange={(e) => setSchedulingSettings({ ...schedulingSettings, managerPhone: e.target.value })} className="mt-2" /></div>
                  <div><Label>Manager email</Label><Input value={schedulingSettings.managerEmail} onChange={(e) => setSchedulingSettings({ ...schedulingSettings, managerEmail: e.target.value })} className="mt-2" /></div>
                </div>
                <div className="mt-6 space-y-3">
                  {WEEKDAY_LABELS.map(([dayKey, label]) => (
                    <div key={dayKey} className="grid gap-3 rounded-3xl border border-slate-200 p-4 sm:grid-cols-[1.1fr_1fr_1fr] sm:items-center">
                      <label className="flex items-center gap-3 text-sm font-medium text-slate-900">
                        <input type="checkbox" checked={schedulingSettings.businessHours[dayKey].enabled} onChange={(e) => updateBusinessHours(dayKey, "enabled", e.target.checked)} />
                        {label}
                      </label>
                      <Input type="time" value={schedulingSettings.businessHours[dayKey].start} onChange={(e) => updateBusinessHours(dayKey, "start", e.target.value)} />
                      <Input type="time" value={schedulingSettings.businessHours[dayKey].end} onChange={(e) => updateBusinessHours(dayKey, "end", e.target.value)} />
                    </div>
                  ))}
                </div>
                <div className="mt-6"><Label>Missed call auto-reply message</Label><Textarea value={schedulingSettings.missedCallText} onChange={(e) => setSchedulingSettings({ ...schedulingSettings, missedCallText: e.target.value })} className="mt-2 min-h-[120px]" /></div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-xl font-bold text-slate-950">Test Booking Form</div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div><Label>Customer name</Label><Input value={bookingForm.customerName} onChange={(e) => setBookingForm({ ...bookingForm, customerName: e.target.value })} className="mt-2" /></div>
                  <div><Label>Phone</Label><Input value={bookingForm.customerPhone} onChange={(e) => setBookingForm({ ...bookingForm, customerPhone: e.target.value })} className="mt-2" /></div>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div><Label>Date</Label><Input type="date" value={bookingForm.date} onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value, time: "" })} className="mt-2" /></div>
                  <div>
                    <Label>Time slot</Label>
                    <select value={bookingForm.time} onChange={(e) => setBookingForm({ ...bookingForm, time: e.target.value })} className="mt-2 h-11 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm outline-none">
                      <option value="">Select a time</option>
                      {availableSlots.map((slot) => <option key={slot}>{slot}</option>)}
                    </select>
                  </div>
                </div>
                <div className="mt-6"><Button className="bg-sky-600 hover:bg-sky-700" onClick={saveBooking} disabled={saving === "booking"}>{saving === "booking" ? "Saving..." : "Save Booking"}</Button></div>
                <div className="mt-6 space-y-3">
                  {bookings.slice(0, 4).map((booking) => (
                    <div key={booking.id} className="rounded-2xl border border-slate-200 p-4 text-sm">
                      {booking.customer_name} · {booking.booking_date} {booking.booking_time}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {view === "voice" && (
          <div className="grid gap-6 xl:grid-cols-[0.62fr_0.38fr]">
            <Card>
              <CardContent className="p-6">
                <div className="text-xl font-bold text-slate-950">Voice-Based Lead Follow-Up Setup</div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div><Label>Business name</Label><Input value={voiceSettings.businessName} onChange={(e) => setVoiceSettings({ ...voiceSettings, businessName: e.target.value })} className="mt-2" /></div>
                  <div><Label>Best callback phone</Label><Input value={voiceSettings.managerPhone} onChange={(e) => setVoiceSettings({ ...voiceSettings, managerPhone: e.target.value })} className="mt-2" /></div>
                </div>
                <div className="mt-4"><Label>Opening line</Label><Textarea value={voiceSettings.openingLine} onChange={(e) => setVoiceSettings({ ...voiceSettings, openingLine: e.target.value })} className="mt-2 min-h-[90px]" /></div>
                <div className="mt-4"><Label>Follow-up goal</Label><Textarea value={voiceSettings.followupGoal} onChange={(e) => setVoiceSettings({ ...voiceSettings, followupGoal: e.target.value })} className="mt-2 min-h-[90px]" /></div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div><Label>Lead name</Label><Input value={leadForm.leadName} onChange={(e) => setLeadForm({ ...leadForm, leadName: e.target.value })} className="mt-2" /></div>
                  <div><Label>Lead phone</Label><Input value={leadForm.leadPhone} onChange={(e) => setLeadForm({ ...leadForm, leadPhone: e.target.value })} className="mt-2" /></div>
                </div>
                <div className="mt-4"><Label>Main lead concern</Label><Textarea value={leadForm.painPoint} onChange={(e) => setLeadForm({ ...leadForm, painPoint: e.target.value })} className="mt-2 min-h-[120px]" /></div>
                <div className="mt-6"><Button className="bg-sky-600 hover:bg-sky-700" onClick={saveLead} disabled={saving === "lead"}>{saving === "lead" ? "Saving..." : "Save Lead"}</Button></div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-xl font-bold text-slate-950">Lead Follow-Up Queue</div>
                <div className="mt-4 space-y-4">
                  {leads.map((lead) => (
                    <div key={lead.id} className="rounded-3xl border border-slate-200 p-4">
                      <div className="text-sm font-semibold text-slate-950">{lead.lead_name}</div>
                      <div className="mt-2 text-xs text-slate-600">{generateVoiceScript(lead)}</div>
                      <select value={lead.stage} onChange={(e) => updateLeadStage(lead.id, e.target.value)} className="mt-3 h-10 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm outline-none">
                        {FOLLOWUP_STAGES.map((stage) => <option key={stage}>{stage}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {view === "employees" && (
          <div className="grid gap-6 xl:grid-cols-[0.62fr_0.38fr]">
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <Stat value={String(employeeStats.total)} label="Team members tracked" />
                <Stat value={String(employeeStats.active)} label="Active now" />
                <Stat value={String(employeeStats.needsHelp)} label="Need help" />
              </div>
              <Card>
                <CardContent className="p-6">
                <div className="text-xl font-bold text-slate-950">Team Visibility Board</div>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div><Label>Employee name</Label><Input value={employeeForm.employeeName} onChange={(e) => setEmployeeForm({ ...employeeForm, employeeName: e.target.value })} className="mt-2" /></div>
                    <div><Label>Role</Label><Input value={employeeForm.role} onChange={(e) => setEmployeeForm({ ...employeeForm, role: e.target.value })} className="mt-2" /></div>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div><Label>Current task</Label><Input value={employeeForm.currentTask} onChange={(e) => setEmployeeForm({ ...employeeForm, currentTask: e.target.value })} className="mt-2" /></div>
                    <div><Label>Status</Label><select value={employeeForm.status} onChange={(e) => setEmployeeForm({ ...employeeForm, status: e.target.value })} className="mt-2 h-11 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm outline-none">{EMPLOYEE_STATUS_OPTIONS.map((status) => <option key={status}>{status}</option>)}</select></div>
                  </div>
                  <div className="mt-6"><Button className="bg-sky-600 hover:bg-sky-700" onClick={saveEmployee} disabled={saving === "employee"}>{saving === "employee" ? "Saving..." : "Add to Hub"}</Button></div>
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardContent className="p-6">
                <div className="text-xl font-bold text-slate-950">Live Team Visibility</div>
                <div className="mt-4 space-y-4">
                  {employees.map((employee) => (
                    <div key={employee.id} className="rounded-3xl border border-slate-200 p-4">
                      <div className="font-semibold text-slate-950">{employee.employee_name}</div>
                      <div className="mt-1 text-sm text-slate-500">{employee.current_task}</div>
                      <select value={employee.status} onChange={(e) => updateEmployeeStatus(employee.id, e.target.value)} className="mt-3 h-10 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm outline-none">
                        {EMPLOYEE_STATUS_OPTIONS.map((status) => <option key={status}>{status}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {view === "kpi" && (
          <div className="grid gap-6 xl:grid-cols-[0.64fr_0.36fr]">
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-wrap gap-2">
                  {KPI_PERIODS.map((period) => <Button key={period} variant={kpiForm.period === period ? "default" : "outline"} onClick={() => setKpiForm((prev) => ({ ...prev, period }))}>{period}</Button>)}
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <div><Label>KPI name</Label><Input value={kpiForm.label} onChange={(e) => setKpiForm({ ...kpiForm, label: e.target.value })} className="mt-2" /></div>
                  <div><Label>Actual</Label><Input type="number" value={kpiForm.actual} onChange={(e) => setKpiForm({ ...kpiForm, actual: e.target.value })} className="mt-2" /></div>
                  <div><Label>Goal</Label><Input type="number" value={kpiForm.goal} onChange={(e) => setKpiForm({ ...kpiForm, goal: e.target.value })} className="mt-2" /></div>
                </div>
                <div className="mt-6"><Button className="bg-sky-600 hover:bg-sky-700" onClick={saveKpi} disabled={saving === "kpi"}>{saving === "kpi" ? "Saving..." : "Add KPI"}</Button></div>
                <div className="mt-6 grid gap-4 lg:grid-cols-2">
                  {kpis.map((entry) => {
                    const percent = entry.goal ? Math.min(100, Math.round((entry.actual / entry.goal) * 100)) : 0;
                    return (
                      <div key={entry.id} className="rounded-3xl border border-slate-200 p-5">
                        <div className="text-base font-semibold text-slate-950">{entry.label}</div>
                        <div className="mt-2 h-3 rounded-full bg-slate-100"><div className="h-full rounded-full bg-sky-600" style={{ width: `${percent}%` }} /></div>
                        <div className="mt-2 text-sm text-slate-500">{entry.actual}{entry.unit} / {entry.goal}{entry.unit}</div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
            <Card className="bg-slate-950 text-white">
              <CardContent className="p-6">
                <div className="text-xl font-bold">Owner Summary</div>
                <div className="mt-4 space-y-3 text-sm text-slate-300">
                  <div>Revenue: {currency(kpiSummary.revenue)}</div>
                  <div>Leads: {kpiSummary.leads}</div>
                  <div>Bookings: {kpiSummary.bookings}</div>
                  <div>Response Rate: {kpiSummary.response}%</div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {view === "response" && (
          <div className="grid gap-6 xl:grid-cols-[0.6fr_0.4fr]">
            <Card>
              <CardContent className="p-6">
                <div className="text-xl font-bold text-slate-950">Customer Response Assistant</div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div><Label>Customer name</Label><Input value={responseForm.customerName} onChange={(e) => setResponseForm({ ...responseForm, customerName: e.target.value })} className="mt-2" /></div>
                  <div><Label>Channel</Label><select value={responseForm.channel} onChange={(e) => setResponseForm({ ...responseForm, channel: e.target.value })} className="mt-2 h-11 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm outline-none">{RESPONSE_CHANNELS.map((channel) => <option key={channel}>{channel}</option>)}</select></div>
                </div>
                <div className="mt-4"><Label>Subject</Label><Input value={responseForm.subject} onChange={(e) => setResponseForm({ ...responseForm, subject: e.target.value })} className="mt-2" /></div>
                <div className="mt-4"><Label>Message</Label><Textarea value={responseForm.message} onChange={(e) => setResponseForm({ ...responseForm, message: e.target.value })} className="mt-2 min-h-[140px]" /></div>
                <div className="mt-6"><Button className="bg-sky-600 hover:bg-sky-700" onClick={saveMessage} disabled={saving === "message"}>{saving === "message" ? "Saving..." : "Add Message"}</Button></div>
              </CardContent>
            </Card>
            <div className="space-y-6">
              <Card className="bg-slate-950 text-white">
                <CardContent className="p-6">
                  <div className="text-xl font-bold">Inbox Summary</div>
                  <div className="mt-4 grid gap-3 text-sm text-slate-300">
                    <div>Total: {responseStats.total}</div>
                    <div>Auto-replied: {responseStats.autoReplied}</div>
                    <div>Needs human: {responseStats.needsHuman}</div>
                    <div>Resolved: {responseStats.resolved}</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {messages.map((item) => (
                      <div key={item.id} className="rounded-3xl border border-slate-200 p-4">
                        <div className="font-semibold text-slate-950">{item.customer_name}</div>
                        <div className="mt-1 text-sm text-slate-500">{item.subject}</div>
                        <div className="mt-2 text-sm text-slate-700">{item.ai_reply}</div>
                        <select value={item.status} onChange={(e) => updateMessageStatus(item.id, e.target.value)} className="mt-3 h-10 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm outline-none">
                          {RESPONSE_STATUSES.map((status) => <option key={status}>{status}</option>)}
                        </select>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {view === "docs" && (
          <div className="grid gap-6 xl:grid-cols-[0.6fr_0.4fr]">
            <div className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  <div className="text-xl font-bold text-slate-950">Paperwork Automation</div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div><Label>Document Type</Label><select value={docForm.docType} onChange={(e) => setDocForm({ ...docForm, docType: e.target.value })} className="mt-2 h-11 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm outline-none">{DOC_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
                    <div><Label>Client Name</Label><Input value={docForm.clientName} onChange={(e) => setDocForm({ ...docForm, clientName: e.target.value })} className="mt-2" /></div>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div><Label>Service</Label><Input value={docForm.service} onChange={(e) => setDocForm({ ...docForm, service: e.target.value })} className="mt-2" /></div>
                    <div><Label>Price</Label><Input value={docForm.price} onChange={(e) => setDocForm({ ...docForm, price: e.target.value })} className="mt-2" /></div>
                  </div>
                  <div className="mt-4"><Label>Notes</Label><Textarea value={docForm.notes} onChange={(e) => setDocForm({ ...docForm, notes: e.target.value })} className="mt-2" /></div>
                  <div className="mt-6"><Button className="bg-sky-600 hover:bg-sky-700" onClick={saveDocument} disabled={saving === "document"}>{saving === "document" ? "Saving..." : "Generate Document"}</Button></div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="text-lg font-bold text-slate-950">Saved Documents</div>
                  <div className="mt-4 space-y-3">
                    {documents.map((doc) => (
                      <div key={doc.id} className="rounded-2xl border border-slate-200 p-3">
                        <div className="font-semibold">{doc.doc_type} - {doc.client_name}</div>
                        <div className="text-xs text-gray-500">{doc.created_at}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-slate-950 text-white shadow-lg">
              <CardContent className="p-6">
                <div className="text-xl font-bold">Document Preview</div>
                <div className="mt-4 whitespace-pre-line text-sm">{generateDocPreview(docForm)}</div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </section>
  );
}

export default function App() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("signup");
  const [session, setSession] = useState(null);
  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [workspaceLoading, setWorkspaceLoading] = useState(false);

  const loadWorkspace = async (nextSession) => {
    if (!nextSession?.user) {
      setWorkspace(null);
      setWorkspaceLoading(false);
      return;
    }

    try {
      setWorkspaceLoading(true);
      const nextWorkspace = await fetchBusinessWorkspace(nextSession.user.id);
      setWorkspace(nextWorkspace);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Could not load workspace.");
      setWorkspace(null);
    } finally {
      setWorkspaceLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      const {
        data: { session: currentSession },
      } = await supabase.auth.getSession();

      if (!active) return;
      setSession(currentSession);
      await loadWorkspace(currentSession);
      if (active) setLoading(false);
    };

    bootstrap();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
      // Avoid awaiting more Supabase work inside the auth callback; it can stall auth flows.
      window.setTimeout(() => {
        void loadWorkspace(nextSession);
      }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
    setWorkspace(null);
    setSession(null);
    setError("");
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">Loading BlackRidge AI...</div>;
  }

  if (session?.user && workspaceLoading && !workspace) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">Loading your workspace...</div>;
  }

  if (session?.user && workspace) {
    return <ClientPortal session={session} workspace={workspace} onReload={() => loadWorkspace(session)} onLogout={logout} />;
  }

  if (session?.user && !workspace && !workspaceLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
        <div className="w-full max-w-xl rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl">
          <div className="text-2xl font-bold">Signed in, but workspace did not load</div>
          <div className="mt-3 text-sm leading-6 text-slate-300">
            {error || "Your account is authenticated, but the app could not load the linked business workspace yet."}
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button className="bg-sky-600 hover:bg-sky-700" onClick={() => loadWorkspace(session)}>
              Retry Workspace Load
            </Button>
            <Button variant="outline" className="border-white/20 bg-transparent text-white hover:bg-white/10" onClick={logout}>
              Log Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <LandingNavbar onOpenAuth={(mode) => { setAuthMode(mode); setAuthOpen(true); }} />
      <LandingHero onOpenAuth={(mode) => { setAuthMode(mode); setAuthOpen(true); }} />
      <LandingProblemSection toolCatalog={TOOL_CATALOG} />
      <LandingHowItWorks />
      <LandingAuditCalculator onOpenAuth={(mode) => { setAuthMode(mode); setAuthOpen(true); }} industries={INDUSTRIES} problems={PROBLEMS} />
      <LandingPricing />
      <LandingPortalPreview onOpenAuth={(mode) => { setAuthMode(mode); setAuthOpen(true); }} />
      <LandingFooter />
      <AuthModal open={authOpen} mode={authMode} onClose={() => setAuthOpen(false)} onAuthed={() => setAuthOpen(false)} />
      {error ? <div className="fixed bottom-4 right-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700 shadow-lg">{error}</div> : null}
    </div>
  );
}
