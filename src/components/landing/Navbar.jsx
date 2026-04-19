import { useState } from "react";
import { Menu, Sparkles, X } from "lucide-react";
import { Button } from "../ui/primitives";

export function Navbar({ onOpenAuth }) {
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
