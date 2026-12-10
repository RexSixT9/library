const field =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-slate-900 focus:outline-2 focus:outline-indigo-600";
const variants = {
  primary: "bg-indigo-600 text-white hover:bg-indigo-700",
  secondary: "border border-slate-200 bg-white hover:bg-slate-50",
  danger: "bg-red-600 text-white hover:bg-red-700",
};
const tones = {
  green: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  red: "bg-red-50 text-red-700",
};

export const Button = ({ variant = "primary", ...p }) => (
  <button
    type="button"
    className={`rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50 ${variants[variant]}`}
    {...p}
  />
);
export const Input = (p) => <input className={field} {...p} />;
export const Select = (p) => <select className={field} {...p} />;
export const Card = ({ children }) => (
  <div className="rounded-lg border border-slate-200 bg-white p-4">
    {children}
  </div>
);
export const Badge = ({ tone, children }) => (
  <span
    className={`whitespace-nowrap rounded-full px-2 py-1 text-xs font-medium ${tones[tone]}`}
  >
    {children}
  </span>
);
export const PageHeader = ({ title, children }) => (
  <div className="flex flex-wrap items-center justify-between gap-4">
    <h1 className="text-2xl font-semibold">{title}</h1>
    {children}
  </div>
);
export const Message = ({ error, children }) => (
  <p
    role={error ? "alert" : "status"}
    className={`py-6 text-center ${error ? "text-red-600" : "text-slate-500"}`}
  >
    {children}
  </p>
);
export const Table = ({ head, children }) => (
  <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
    <table className="w-full text-left text-sm [&_td]:p-3 [&_th]:p-3 [&_tr]:border-b [&_tr]:border-slate-200">
      <thead className="text-slate-500">
        <tr>
          {head.map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);
export const Modal = ({ title, children }) => (
  <div className="fixed inset-0 flex items-center justify-center bg-slate-900/40 p-4">
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="w-full max-w-sm space-y-4 rounded-lg bg-white p-6"
    >
      <h2 className="font-semibold">{title}</h2>
      {children}
    </div>
  </div>
);
