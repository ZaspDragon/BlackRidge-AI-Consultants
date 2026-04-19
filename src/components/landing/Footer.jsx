export function Footer() {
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
