import { useEffect, useState } from "react";
import { Activity, CalendarDays, Eye, Users } from "lucide-react";
import { api } from "@/lib/api";
import { LANGUAGES } from "@/i18n";
import { tr } from "@/i18n/tr";
import { appLocale } from "@/lib/locale";
import { EmptyNote, FilterPills, PageError, PageHeader, PageLoading, Panel, StatCard, paletteColor } from "@/components/staff/StaffKit";

interface UsageSummary {
  days: number;
  activeToday: number;
  active7: number;
  active30: number;
  pageViews: number;
  daily: { day: string; users: number; views: number }[];
  pages: { path: string; views: number; users: number }[];
  features: { event: string; uses: number; users: number }[];
  roles: { role: string; users: number }[];
  languages: { lang: string; users: number }[];
  devices: { device: string; users: number }[];
}

type Range = "7" | "30" | "90";

const featureLabel = (e: string): string =>
  ({
    placement_start: tr("Started the placement test"),
    practice_start: tr("Started a practice session"),
    practice_test_start: tr("Started a practice test, mock or real test"),
    practice_test_finish: tr("Finished a practice test, mock or real test"),
    coach_message: tr("Sent a message to the AI Coach"),
    language_change: tr("Changed the app language"),
  })[e] ?? e;

const roleLabel = (r: string): string =>
  ({
    learner: tr("Learners"),
    manager: tr("Managers"),
    org_admin: tr("Org Admins"),
    admin: tr("Admins"),
    super_admin: tr("Super Admin"),
    recruiter: tr("Recruiters"),
    candidate: tr("Candidates"),
    partner: tr("Channel Partners"),
  })[r] ?? r;

const deviceLabel = (d: string): string => ({ phone: tr("Phone"), tablet: tr("Tablet"), computer: tr("Computer") })[d] ?? tr("Unknown");
const num = (n: number) => new Intl.NumberFormat(appLocale()).format(n);
const langLabel = (l: string): string => LANGUAGES.find((x) => x.code === l)?.label ?? tr("Unknown");

function Bars({ rows, palette }: { rows: { label: string; n: number }[]; palette: "terracotta" | "moss" }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  if (!rows.length) return <EmptyNote>{tr("Nothing recorded yet.")}</EmptyNote>;
  return (
    <div className="flex flex-col gap-2">
      {rows.map((r, i) => (
        <div key={r.label} className="flex items-center gap-3">
          <span className="w-40 shrink-0 text-sm text-ink truncate" title={r.label}>{r.label}</span>
          <div className="flex-1 h-5 rounded-input bg-rule overflow-hidden">
            <div className="h-full rounded-input" style={{ width: `${Math.max((r.n / max) * 100, r.n ? 4 : 0)}%`, background: paletteColor(palette, i) }} />
          </div>
          <span className="w-12 text-end text-xs text-muted">{num(r.n)}</span>
        </div>
      ))}
    </div>
  );
}

// Product usage (Spica staff): which screens and features signed-in people
// use. Counted by Spica itself, without cookies or outside trackers.
export function StaffUsage() {
  const [range, setRange] = useState<Range>("30");
  const [data, setData] = useState<UsageSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = () => {
    setError(null);
    api<UsageSummary>(`/usage/summary?days=${range}`)
      .then(setData)
      .catch(() => setError(tr("Could not load usage.")));
  };
  useEffect(load, [range]);

  if (error) return <PageError message={error} onRetry={load} />;
  if (!data) return <PageLoading />;
  const maxDay = Math.max(1, ...data.daily.map((d) => d.users));
  const dayLabel = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString(appLocale(), { day: "numeric", month: "short", timeZone: "UTC" });

  return (
    <div className="flex flex-col gap-6 w-full">
      <PageHeader
        title={tr("Usage")}
        subtitle={tr("Which screens and features signed-in people use. Counted by Spica itself, without cookies or outside trackers; kept 13 months.")}
        actions={<FilterPills value={range} onChange={setRange} options={[["7", tr("7 days")], ["30", tr("30 days")], ["90", tr("90 days")]]} />}
      />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard variant="glass" palette="terracotta" index={0} icon={Activity} value={num(data.activeToday)} label={tr("Active today")} />
        <StatCard variant="glass" palette="terracotta" index={1} icon={CalendarDays} value={num(data.active7)} label={tr("Active in the last 7 days")} />
        <StatCard variant="glass" palette="terracotta" index={2} icon={Users} value={num(data.active30)} label={tr("Active in the last 30 days")} />
        <StatCard variant="glass" palette="terracotta" index={3} icon={Eye} value={num(data.pageViews)} label={tr("Screens opened")} sub={tr("In the period shown")} />
      </div>

      <Panel title={tr("Active people each day")}>
        {data.daily.length === 0 ? (
          <EmptyNote>{tr("Nothing recorded yet.")}</EmptyNote>
        ) : (
          <div className="flex items-end gap-1 h-40 overflow-x-auto">
            {data.daily.map((d) => (
              <div key={d.day} className="flex-1 min-w-[10px] flex flex-col items-center justify-end h-full" title={`${dayLabel(d.day)}: ${tr("{{n}} people, {{v}} screens", { n: d.users, v: d.views })}`}>
                <div className="w-full rounded-t" style={{ height: `${(d.users / maxDay) * 100}%`, minHeight: 3, background: paletteColor("terracotta", 1) }} />
              </div>
            ))}
          </div>
        )}
      </Panel>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title={tr("Features used")}>
          <Bars palette="moss" rows={data.features.map((f) => ({ label: featureLabel(f.event), n: f.uses }))} />
        </Panel>
        <Panel title={tr("Who uses Spica")}>
          <Bars palette="terracotta" rows={data.roles.map((r) => ({ label: roleLabel(r.role), n: r.users }))} />
        </Panel>
        <Panel title={tr("App language")}>
          <Bars palette="moss" rows={data.languages.map((r) => ({ label: langLabel(r.lang), n: r.users }))} />
        </Panel>
        <Panel title={tr("Device")}>
          <Bars palette="terracotta" rows={data.devices.map((r) => ({ label: deviceLabel(r.device), n: r.users }))} />
        </Panel>
      </div>

      <Panel title={tr("Most opened screens")}>
        {data.pages.length === 0 ? (
          <EmptyNote>{tr("Nothing recorded yet.")}</EmptyNote>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-start text-xs font-semibold uppercase tracking-wide text-muted border-b border-rule">
                  <th className="py-2 text-start">{tr("Screen")}</th>
                  <th className="py-2 text-end">{tr("Times opened")}</th>
                  <th className="py-2 text-end">{tr("People")}</th>
                </tr>
              </thead>
              <tbody>
                {data.pages.map((p) => (
                  <tr key={p.path} className="border-b border-rule last:border-0">
                    <td className="py-2 font-mono text-xs" dir="ltr">{p.path}</td>
                    <td className="py-2 text-end">{num(p.views)}</td>
                    <td className="py-2 text-end">{num(p.users)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
