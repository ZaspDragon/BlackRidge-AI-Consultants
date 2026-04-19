import { CheckCircle2 } from "lucide-react";
import { cls } from "../../lib/appUtils";
import { Badge, Card, CardContent } from "../ui/primitives";

export function Pricing() {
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
