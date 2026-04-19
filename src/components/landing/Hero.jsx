import { motion } from "framer-motion";
import { CheckCircle2, ChevronRight, Sparkles, Wand2 } from "lucide-react";
import { Badge, Button, Card, CardContent, Stat } from "../ui/primitives";

export function Hero({ onOpenAuth }) {
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(14,165,233,0.22),_transparent_28%),radial-gradient(circle_at_top_left,_rgba(59,130,246,0.18),_transparent_25%),linear-gradient(to_bottom,_#f8fcff,_#eef7ff_40%,_#ffffff)]" />
      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8 lg:pb-28 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <div>
            <Badge className="mb-5 bg-sky-100 px-4 py-1.5 text-sky-700">Built for local businesses that want AI without the headache</Badge>
            <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Add real AI tools to your business <span className="text-sky-600">without rebuilding everything</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              BlackRidge AI installs practical systems like missed call recovery, lead follow-up, customer response, and owner dashboards.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button className="h-12 bg-slate-900 px-6 hover:bg-slate-800" onClick={() => onOpenAuth("signup")}>
                Start Free Account <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
              <a href="#audit">
                <Button variant="outline" className="h-12 w-full px-6 sm:w-auto">
                  Get AI Solutions Plan
                </Button>
              </a>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Stat value="6+" label="AI tool types available" />
              <Stat value="72 hrs" label="Typical setup window" />
              <Stat value="1 plan" label="Custom solution map" />
            </div>
          </div>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="relative">
            <div className="absolute -left-4 top-10 hidden h-28 w-28 rounded-full bg-sky-200/60 blur-2xl sm:block" />
            <Card className="overflow-hidden border-white/70 bg-white/85 shadow-2xl backdrop-blur-xl">
              <CardContent className="p-5 sm:p-7">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">AI Tool Snapshot</div>
                    <div className="text-xs text-slate-500">Example upgrade mix for a local business</div>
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
                    "Scheduling linked to owner / manager workflow",
                    "Voice-based lead follow-up sequence",
                    "Employee visibility dashboard",
                    "Paperwork automation + reporting",
                  ].map((item, index) => (
                    <div key={item} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-900 text-white">
                          {index + 1}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-slate-900">{item}</div>
                          <div className="text-xs text-slate-500">Ready to scope</div>
                        </div>
                      </div>
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    </div>
                  ))}
                </div>

                <div className="mt-6 rounded-3xl bg-slate-950 p-5 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-slate-300">What happens next</div>
                      <div className="mt-2 text-xl font-bold">We map the tools, install the systems, and keep them live.</div>
                    </div>
                    <div className="rounded-3xl bg-white/10 p-4 text-sky-300">
                      <Wand2 className="h-7 w-7" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
