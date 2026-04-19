import { BarChart3, Clock3, Phone } from "lucide-react";
import { Badge, Card, CardContent } from "../ui/primitives";

function ToolCard({ item }) {
  const Icon = item.icon;
  return (
    <Card className="h-full rounded-3xl border-slate-200/70 bg-white/90 shadow-md transition hover:-translate-y-1 hover:shadow-xl">
      <CardContent className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
            <Icon className="h-6 w-6" />
          </div>
          <Badge className="bg-slate-100 text-slate-700">{item.category}</Badge>
        </div>
        <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
        <p className="mt-2 text-sm leading-6 text-slate-600">{item.desc}</p>
        <Badge className="mt-4 bg-slate-900 px-3 py-1 text-white">
          {item.impact}
        </Badge>
      </CardContent>
    </Card>
  );
}

export function ProblemSection({ toolCatalog }) {
  const items = [
    {
      title: "Stop missed calls and lost leads",
      text: "Use smart response tools, better scheduling, and follow-up systems so prospects stop slipping away.",
      icon: Phone,
    },
    {
      title: "Replace manual admin work",
      text: "Cut paperwork, repetitive messages, reminders, and manual status checking with practical automations.",
      icon: Clock3,
    },
    {
      title: "Track employees and business activity",
      text: "Give owners and managers one clear place to see team movement, tasks, results, and follow-up status.",
      icon: BarChart3,
    },
  ];

  return (
    <section id="solutions" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <Badge className="bg-slate-100 px-4 py-1.5 text-slate-700">Actual tools you can offer</Badge>
        <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Real AI tools local businesses can add right now</h2>
        <p className="mt-4 text-base leading-7 text-slate-600">
          This is no longer just an AI pitch. It&apos;s a menu of practical systems you can build, install, or source for clients.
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
        {toolCatalog.map((item) => <ToolCard key={item.title} item={item} />)}
      </div>
    </section>
  );
}
