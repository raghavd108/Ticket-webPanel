import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileText,
  Loader2,
  MessageSquare,
  RefreshCw,
  Ticket,
  UserRound,
} from "lucide-react";
import { api } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

interface Developer {
  id?: string;
  _id?: string;
  userName?: string;
  name?: string;
  email?: string;
  designation?: string;
}

interface ReportActivity {
  id?: string;
  _id?: string;
  complaintId?: string;
  remark: string;
  previousStatus?: string | null;
  newStatus?: string | null;
  createdAt: string;
  complaint?: {
    id?: string;
    _id?: string;
    module?: string;
    problem?: string;
    status?: {
      code?: string;
      name?: string;
    } | null;
  } | null;
}

interface WorkReport {
  developer?: Developer;
  filters?: {
    from: string;
    to: string;
  };
  summary?: {
    totalUpdates: number;
    totalTickets: number;
  };
  activities?: ReportActivity[];
}

const toDateInputValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const displayDate = (value?: string) => {
  if (!value) return "—";
  const [year, month, day] = value.slice(0, 10).split("-");
  return year && month && day ? `${day}-${month}-${year}` : value;
};

const formatActivityDate = (value?: string) => {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getDeveloperId = (developer: Developer) =>
  String(developer.id ?? developer._id ?? "");

const getDeveloperName = (developer?: Developer | null) =>
  developer?.userName || developer?.name || developer?.email || "Developer";

const statusClass = (status?: string | null) => {
  const value = String(status || "")
    .toLowerCase()
    .replaceAll("_", "-");

  if (
    ["resolved", "completed", "work-completed", "release-updated"].includes(
      value,
    )
  ) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  if (["in-progress", "in progress"].includes(value)) {
    return "border-violet-200 bg-violet-50 text-violet-700";
  }
  if (["pending", "assigned"].includes(value)) {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }
  if (value === "cancelled") {
    return "border-red-200 bg-red-50 text-red-700";
  }
  return "border-gray-200 bg-gray-100 text-gray-700";
};

export default function DeveloperWorkReport() {
  const { theme } = useTheme();

  const today = useMemo(() => toDateInputValue(new Date()), []);
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [selectedDeveloperId, setSelectedDeveloperId] = useState("");
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);

  const [loadingDevelopers, setLoadingDevelopers] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState<WorkReport | null>(null);

  const colors = {
    background: theme.background,
    card: theme.white,
    text: theme.text,
    muted: theme.muted,
    border: theme.border,
    primary: theme.primary,
    primarySoft: theme.primarySoft || theme.background,
    input: theme.input || theme.white,
  };

  const selectedDeveloper = developers.find(
    (developer) => getDeveloperId(developer) === selectedDeveloperId,
  );

  const fetchDevelopers = async () => {
    try {
      setError("");
      setLoadingDevelopers(true);

      // The shared api client already applies the configured API base URL
      // and authentication headers/interceptors.
      const response = await api.get("/complain/reports/developers");
      const list = response.data?.developers || [];

      setDevelopers(Array.isArray(list) ? list : []);
    } catch (err: any) {
      console.error(
        "FETCH REPORT DEVELOPERS ERROR:",
        err?.response?.data || err,
      );
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load developers. Please try again.",
      );
    } finally {
      setLoadingDevelopers(false);
    }
  };

  useEffect(() => {
    void fetchDevelopers();
  }, []);

  const generateReport = async () => {
    if (!selectedDeveloperId) {
      setError("Please select a developer first.");
      return;
    }

    if (!from || !to) {
      setError("Please select both the start date and end date.");
      return;
    }

    if (from > to) {
      setError("Start date cannot be after end date.");
      return;
    }

    try {
      setGenerating(true);
      setError("");
      setReport(null);

      const response = await api.get("/complain/reports/developer-work", {
        params: {
          employeeId: selectedDeveloperId,
          from,
          to,
        },
      });

      setReport(response.data || null);
    } catch (err: any) {
      console.error(
        "GENERATE DEVELOPER REPORT ERROR:",
        err?.response?.data || err,
      );
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to generate report. Please try again.",
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDevelopers();
    setRefreshing(false);
  };

  const activities = report?.activities || [];

  return (
    <div
      className="min-h-full w-full rounded-2xl p-4 sm:p-6"
      style={{ backgroundColor: colors.background, color: colors.text }}
    >
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: colors.primarySoft,
                color: colors.primary,
              }}
            >
              <FileText size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold sm:text-2xl">
                Developer Work Report
              </h1>
              <p className="mt-1 text-sm" style={{ color: colors.muted }}>
                Review work remarks recorded through ticket updates.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loadingDevelopers || refreshing}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border px-3 py-2 text-sm font-medium transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
            style={{ borderColor: colors.border, backgroundColor: colors.card }}
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
            Refresh developers
          </button>
        </div>

        <section
          className="rounded-2xl border p-4 sm:p-5"
          style={{ backgroundColor: colors.card, borderColor: colors.border }}
        >
          <div className="mb-5 flex items-center gap-2">
            <Activity size={18} style={{ color: colors.primary }} />
            <h2 className="font-semibold">Report filters</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="block">
              <span className="mb-2 block text-sm font-medium">
                Select developer
              </span>
              <div className="relative">
                <UserRound
                  size={17}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: colors.muted }}
                />
                <select
                  value={selectedDeveloperId}
                  onChange={(event) => {
                    setSelectedDeveloperId(event.target.value);
                    setReport(null);
                    setError("");
                  }}
                  disabled={loadingDevelopers}
                  className="h-11 w-full appearance-none rounded-xl border py-2 pl-10 pr-10 text-sm outline-none focus:ring-2"
                  style={{
                    backgroundColor: colors.input,
                    borderColor: colors.border,
                    color: colors.text,
                  }}
                >
                  <option value="">
                    {loadingDevelopers
                      ? "Loading developers..."
                      : "Choose a developer"}
                  </option>
                  {developers.map((developer) => (
                    <option
                      key={getDeveloperId(developer)}
                      value={getDeveloperId(developer)}
                    >
                      {getDeveloperName(developer)}
                      {developer.designation
                        ? ` — ${developer.designation}`
                        : ""}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: colors.muted }}
                />
              </div>
              {selectedDeveloper?.email && (
                <span
                  className="mt-1.5 block text-xs"
                  style={{ color: colors.muted }}
                >
                  {selectedDeveloper.email}
                </span>
              )}
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">From date</span>
              <div className="relative">
                <CalendarDays
                  size={17}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: colors.muted }}
                />
                <input
                  type="date"
                  value={from}
                  max={to || undefined}
                  onChange={(event) => {
                    setFrom(event.target.value);
                    setReport(null);
                    setError("");
                  }}
                  className="h-11 w-full rounded-xl border px-10 text-sm outline-none focus:ring-2"
                  style={{
                    colorScheme:
                      theme.background === "#0B0B0B" ? "dark" : "light",
                    backgroundColor: colors.input,
                    borderColor: colors.border,
                    color: colors.text,
                  }}
                />
              </div>
              <span
                className="mt-1.5 block text-xs"
                style={{ color: colors.muted }}
              >
                {displayDate(from)} (DD-MM-YYYY)
              </span>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">To date</span>
              <div className="relative">
                <CalendarDays
                  size={17}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: colors.muted }}
                />
                <input
                  type="date"
                  value={to}
                  min={from || undefined}
                  onChange={(event) => {
                    setTo(event.target.value);
                    setReport(null);
                    setError("");
                  }}
                  className="h-11 w-full rounded-xl border px-10 text-sm outline-none focus:ring-2"
                  style={{
                    colorScheme:
                      theme.background === "#0B0B0B" ? "dark" : "light",
                    backgroundColor: colors.input,
                    borderColor: colors.border,
                    color: colors.text,
                  }}
                />
              </div>
              <span
                className="mt-1.5 block text-xs"
                style={{ color: colors.muted }}
              >
                {displayDate(to)} (DD-MM-YYYY)
              </span>
            </label>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div
            className="mt-5 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between"
            style={{ borderColor: colors.border }}
          >
            <p className="text-xs" style={{ color: colors.muted }}>
              Select an employee and date range to generate the work report.
            </p>
            <button
              type="button"
              onClick={generateReport}
              disabled={
                generating || loadingDevelopers || developers.length === 0
              }
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              style={{ backgroundColor: colors.primary }}
            >
              {generating ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <FileText size={17} />
              )}
              {generating ? "Generating..." : "Generate report"}
            </button>
          </div>
        </section>

        {!loadingDevelopers && developers.length === 0 && (
          <div
            className="rounded-xl border p-4 text-sm"
            style={{
              backgroundColor: colors.card,
              borderColor: colors.border,
              color: colors.muted,
            }}
          >
            No active employees with a Developer designation were found.
          </div>
        )}

        {report && (
          <section className="space-y-5">
            <div
              className="flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              style={{
                backgroundColor: colors.card,
                borderColor: colors.border,
              }}
            >
              <div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={18} style={{ color: colors.primary }} />
                  <h2 className="text-lg font-bold">Work Report</h2>
                </div>
                <p className="mt-1 text-sm font-medium">
                  {getDeveloperName(report.developer || selectedDeveloper)}
                </p>
                <p className="mt-1 text-xs" style={{ color: colors.muted }}>
                  {displayDate(report.filters?.from || from)} to{" "}
                  {displayDate(report.filters?.to || to)}
                </p>
              </div>
              <div
                className="rounded-xl px-3 py-2 text-xs font-medium"
                style={{
                  backgroundColor: colors.primarySoft,
                  color: colors.primary,
                }}
              >
                {activities.length} recorded{" "}
                {activities.length === 1 ? "update" : "updates"}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div
                className="rounded-2xl border p-5"
                style={{
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm" style={{ color: colors.muted }}>
                      Work updates
                    </p>
                    <p className="mt-2 text-3xl font-bold tabular-nums">
                      {report.summary?.totalUpdates ?? activities.length}
                    </p>
                  </div>
                  <div
                    className="rounded-xl p-3"
                    style={{
                      backgroundColor: colors.primarySoft,
                      color: colors.primary,
                    }}
                  >
                    <MessageSquare size={22} />
                  </div>
                </div>
              </div>

              <div
                className="rounded-2xl border p-5"
                style={{
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm" style={{ color: colors.muted }}>
                      Tickets worked on
                    </p>
                    <p className="mt-2 text-3xl font-bold tabular-nums">
                      {report.summary?.totalTickets ?? 0}
                    </p>
                  </div>
                  <div
                    className="rounded-xl p-3"
                    style={{
                      backgroundColor: colors.primarySoft,
                      color: colors.primary,
                    }}
                  >
                    <Ticket size={22} />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold">Recorded work</h3>
                <span className="text-xs" style={{ color: colors.muted }}>
                  {activities.length} entries
                </span>
              </div>

              {activities.length > 0 ? (
                <div className="space-y-3">
                  {activities.map((activity, index) => {
                    const ticket = activity.complaint;
                    const key =
                      activity.id ||
                      activity._id ||
                      `${activity.complaintId}-${index}`;
                    const status = ticket?.status?.name || activity.newStatus;

                    return (
                      <article
                        key={key}
                        className="rounded-2xl border p-4 sm:p-5"
                        style={{
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                        }}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <h4 className="font-semibold">
                              {ticket?.module || "Ticket"}
                            </h4>
                            <p
                              className="mt-1 break-all text-xs"
                              style={{ color: colors.muted }}
                            >
                              Ticket ID:{" "}
                              {ticket?.id ||
                                ticket?._id ||
                                activity.complaintId ||
                                "Unavailable"}
                            </p>
                          </div>
                          {status && (
                            <span
                              className={`inline-flex w-fit rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClass(status)}`}
                            >
                              {status}
                            </span>
                          )}
                        </div>

                        {ticket?.problem && (
                          <p
                            className="mt-3 line-clamp-3 text-sm leading-6"
                            style={{ color: colors.muted }}
                          >
                            {ticket.problem}
                          </p>
                        )}

                        <div
                          className="mt-4 rounded-r-xl border-l-[3px] px-4 py-3 text-sm leading-6"
                          style={{
                            borderLeftColor: colors.primary,
                            backgroundColor: colors.primarySoft,
                            color: colors.text,
                          }}
                        >
                          {activity.remark || "No remark provided."}
                        </div>

                        {activity.newStatus && (
                          <p
                            className="mt-3 text-xs"
                            style={{ color: colors.muted }}
                          >
                            Status updated: {activity.previousStatus || "New"} →{" "}
                            {activity.newStatus}
                          </p>
                        )}

                        <div
                          className="mt-4 flex items-center gap-2 text-xs"
                          style={{ color: colors.muted }}
                        >
                          <Clock3 size={14} />
                          {formatActivityDate(activity.createdAt)}
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div
                  className="flex flex-col items-center rounded-2xl border px-5 py-10 text-center"
                  style={{
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  }}
                >
                  <FileText size={32} style={{ color: colors.muted }} />
                  <h4 className="mt-3 font-semibold">No Work Remarks Found</h4>
                  <p
                    className="mt-1 max-w-md text-sm"
                    style={{ color: colors.muted }}
                  >
                    This developer has no ticket remarks in the selected date
                    range.
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {!report &&
          !generating &&
          !loadingDevelopers &&
          developers.length > 0 && (
            <div
              className="py-6 text-center text-sm"
              style={{ color: colors.muted }}
            >
              Choose a developer and date range, then generate the report.
            </div>
          )}
      </div>
    </div>
  );
}
