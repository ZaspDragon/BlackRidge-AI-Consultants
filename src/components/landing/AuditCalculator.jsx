import { useMemo, useState } from "react";
import { CheckCircle2, Wand2 } from "lucide-react";
import { currency } from "../../lib/appUtils";
import { Badge, Button, Card, CardContent, Input, Label, Textarea } from "../ui/primitives";

function cls(...items) {
  return items.filter(Boolean).join(" ");
}

export function AuditCalculator({ onOpenAuth, industries, problems }) {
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
                  {industries.map((industry) => <option key={industry}>{industry}</option>)}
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
                  {problems.map((problem) => (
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
                  ? "Turn this audit into a real implementation plan, then start a trial on the package that fits."
                  : "Choose at least one problem to unlock recommended tools, then move into a real implementation plan."}
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <Button
                  className="h-12 bg-sky-600 hover:bg-sky-700"
                  onClick={() => onOpenAuth("signup")}
                  disabled={results.suggestions.length === 0}
                >
                  Start Trial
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
