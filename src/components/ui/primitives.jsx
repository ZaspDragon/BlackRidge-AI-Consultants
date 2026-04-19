import { cls, hasUtility } from "../../lib/appUtils";

export function Card({ className = "", children }) {
  return (
    <div
      className={cls(
        "rounded-[2rem] border shadow-md",
        !hasUtility(className, "border-") && "border-slate-200",
        !hasUtility(className, "bg-") && "bg-white",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardContent({ className = "", children }) {
  return <div className={className}>{children}</div>;
}

export function Button({ className = "", variant = "default", children, ...props }) {
  const variants = {
    default: "border-transparent bg-slate-900 text-white hover:bg-slate-800",
    outline: "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
    ghost: "border-transparent bg-transparent text-slate-700 hover:bg-slate-100",
  };

  return (
    <button
      className={cls(
        "inline-flex items-center justify-center rounded-2xl border px-4 py-2.5 text-sm font-medium transition",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input(props) {
  return (
    <input
      {...props}
      className={cls(
        "h-11 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-sky-500",
        props.className
      )}
    />
  );
}

export function Label({ className = "", children, ...props }) {
  return (
    <label className={cls("text-sm font-medium text-slate-700", className)} {...props}>
      {children}
    </label>
  );
}

export function Textarea(props) {
  return (
    <textarea
      {...props}
      className={cls(
        "w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500",
        props.className
      )}
    />
  );
}

export function Badge({ className = "", children }) {
  return <span className={cls("inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold", className)}>{children}</span>;
}

export function Stat({ value, label }) {
  return (
    <Card className="rounded-3xl border-white/60 bg-white/80 shadow-lg backdrop-blur">
      <CardContent className="p-5 sm:p-6">
        <div className="text-2xl font-bold tracking-tight sm:text-3xl">{value}</div>
        <div className="mt-1 text-sm text-slate-600">{label}</div>
      </CardContent>
    </Card>
  );
}
