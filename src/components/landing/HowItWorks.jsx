import { Badge, Card, CardContent } from "../ui/primitives";

export function HowItWorks() {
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
