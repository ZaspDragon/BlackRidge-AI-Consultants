import { CheckCircle2 } from "lucide-react";
import { Badge, Button, Card, CardContent } from "../ui/primitives";

export function PortalPreview({ onOpenAuth }) {
  return (
    <section id="portal" className="bg-gradient-to-b from-sky-50 to-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <Badge className="bg-white px-4 py-1.5 text-slate-700 shadow-sm">Client portal</Badge>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Let clients review plans, start trials, and track installed systems</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Owners can log in, review their AI plan, see implementation status, and move from trial into managed support without chasing emails.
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
