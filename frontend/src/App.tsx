
import { useCallback, useEffect, useState } from "react";
import type { ElementType, FormEvent } from "react";

import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Database,
  Gauge,
  LayoutDashboard,
  Network,
  Search,
  Settings,
  ShieldCheck,
  Zap,
  Server,
  RefreshCw,
  CircleHelp,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const API_BASE = "http://127.0.0.1:8000";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type IncidentRecord = {
  id: number;
  title: string;
  service: string;
  description: string;
  severity: string;
  status: string;
  created_at: string;
};

type RiskResult = {
  service: string;
  risk_assessment: {
    risk_score: number;
    risk_level: string;
    reasons: string[];
    metrics: Record<string, number>;
    evaluated_at: string;
  };
  historical_memories_used: number;
  historical_memories: string[];
  ai_risk_analysis: string;
};

type InvestigationResult = {
  incident: {
    id: number;
    title: string;
    service: string;
    description: string;
    severity: string;
    status: string;
  };
  memories_used: number;
  historical_memories: string[];
  ai_investigation: string;
};

// --------------------------------------------------
// MARKDOWN RENDERING
// --------------------------------------------------

function MarkdownReport({ content }: { content: string }) {
  const cleanedContent = content.replace(/\\([#*_`~>|])/g, "$1");

  return (
    <div className="break-words text-sm leading-7 text-slate-300 [&_h1]:mb-4 [&_h1]:mt-5 [&_h1]:text-xl [&_h1]:font-bold [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:font-semibold [&_strong]:font-bold [&_strong]:text-white [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-slate-700 [&_th]:bg-slate-800 [&_th]:p-2 [&_td]:border [&_td]:border-slate-700 [&_td]:p-2 [&_hr]:my-4 [&_hr]:border-slate-700 [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-cyan-500 [&_blockquote]:pl-4 [&_blockquote]:text-slate-400 [&_code]:rounded [&_code]:bg-slate-800 [&_code]:px-1 [&_code]:text-cyan-300">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {cleanedContent}
      </ReactMarkdown>
    </div>
  );
}

// --------------------------------------------------
// NAVIGATION AND DEMO DATA
// --------------------------------------------------

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Incidents", icon: AlertTriangle },
  { name: "Hindsight Memory", icon: BrainCircuit },
  { name: "Predictive Analysis", icon: Gauge },
  { name: "Service Map", icon: Network },
  { name: "Settings", icon: Settings },
];

const services = [
  { name: "API Gateway", status: "Healthy", latency: "42 ms", uptime: "99.99%" },
  { name: "Order Service", status: "Healthy", latency: "86 ms", uptime: "99.95%" },
  { name: "Payment Service", status: "Warning", latency: "1.2 s", uptime: "98.72%" },
  { name: "Inventory Service", status: "Healthy", latency: "64 ms", uptime: "99.98%" },
  { name: "Database", status: "Warning", latency: "1.2 s", uptime: "98.72%" },
  { name: "Message Queue", status: "Healthy", latency: "28 ms", uptime: "99.99%" },
];

const demoIncidents = [
  {
    id: "#INC-005",
    title: "Payment API Timeout",
    service: "Payment Service",
    severity: "High",
    status: "Resolved",
    time: "December 15, 2026",
  },
  {
    id: "#INC-004",
    title: "Database Connection Exhaustion",
    service: "Database",
    severity: "Medium",
    status: "Monitoring",
    time: "December 15, 2026",
  },
  {
    id: "#INC-003",
    title: "Order Processing Delay",
    service: "Order Service",
    severity: "Low",
    status: "Resolved",
    time: "December 14, 2026",
  },
];

// --------------------------------------------------
// REUSABLE COMPONENTS
// --------------------------------------------------

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-white">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

function StatCard({
  label,
  value,
  note,
  icon: Icon,
  color,
  bg,
}: {
  label: string;
  value: string;
  note: string;
  icon: ElementType;
  color: string;
  bg: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        <div className={`rounded-lg p-2 ${bg} ${color}`}>
          <Icon size={19} />
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{note}</p>
    </div>
  );
}

function Status({ value }: { value: string }) {
  const normalized = value.toLowerCase();

  const healthy = ["healthy", "resolved"].includes(normalized);
  const warning = ["warning", "monitoring", "in_progress"].includes(normalized);

  return (
    <span
      className={`text-xs font-medium ${
        healthy
          ? "text-emerald-400"
          : warning
            ? "text-amber-400"
            : "text-red-400"
      }`}
    >
      ● {value}
    </span>
  );
}

// --------------------------------------------------
// DASHBOARD
// --------------------------------------------------

function DashboardPage() {
  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <SectionHeading
          title="System Overview"
          description="Monitor services, investigate incidents and anticipate operational risks."
        />
        <span className="text-xs text-slate-500">
          <Clock3 className="mr-1 inline" size={14} />
          Illustrative service data
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Incidents"
          value="05"
          note="Demo overview"
          icon={AlertTriangle}
          color="text-cyan-400"
          bg="bg-cyan-400/10"
        />
        <StatCard
          label="Active Incidents"
          value="01"
          note="Demo overview"
          icon={Activity}
          color="text-amber-400"
          bg="bg-amber-400/10"
        />
        <StatCard
          label="Resolved Incidents"
          value="04"
          note="Demo overview"
          icon={CheckCircle2}
          color="text-emerald-400"
          bg="bg-emerald-400/10"
        />
        <StatCard
          label="Predicted Risks"
          value="02"
          note="Demo indicators"
          icon={ShieldCheck}
          color="text-purple-400"
          bg="bg-purple-400/10"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5 xl:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-white">Service Health</h3>
              <p className="mt-1 text-xs text-slate-500">
                Illustrative service status
              </p>
            </div>
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
              4 Healthy · 2 Warning
            </span>
          </div>

          <div className="space-y-3">
            {services.map((service) => (
              <div
                key={service.name}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0b1220] p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-slate-800 p-2 text-slate-400">
                    <Database size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">
                      {service.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Latency: {service.latency}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <Status value={service.status} />
                  <p className="mt-1 text-xs text-slate-500">
                    Uptime {service.uptime}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-[#101a2b] p-5">
          <div className="flex items-center gap-2 text-amber-400">
            <Zap size={19} />
            <span className="text-sm font-semibold">
              Previously Tested Risk
            </span>
          </div>

          <p className="mt-5 text-3xl font-bold text-white">50 / 100</p>
          <p className="mt-1 text-sm text-amber-400">
            Medium Risk · Payment Service
          </p>

          <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-1/2 rounded-full bg-amber-400" />
          </div>

          <div className="mt-6 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Warning Signals
            </p>
            <div className="flex gap-2 text-sm text-slate-300">
              <AlertTriangle size={16} className="shrink-0 text-amber-400" />
              Database connections near exhaustion
            </div>
            <div className="flex gap-2 text-sm text-slate-300">
              <AlertTriangle size={16} className="shrink-0 text-amber-400" />
              Critical query latency
            </div>
          </div>

          <p className="mt-5 border-t border-slate-700 pt-3 text-xs text-slate-500">
            Previously tested API result, not a live monitoring feed.
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5 xl:col-span-2">
          <h3 className="font-semibold text-white">Recent Incidents</h3>
          <p className="mt-1 text-xs text-slate-500">
            Illustrative incident overview
          </p>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[580px] text-left text-sm">
              <thead className="border-b border-slate-800 text-xs text-slate-500">
                <tr>
                  <th className="pb-3 font-medium">Incident</th>
                  <th className="pb-3 font-medium">Service</th>
                  <th className="pb-3 font-medium">Severity</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {demoIncidents.map((incident) => (
                  <tr key={incident.id} className="border-b border-slate-800/70">
                    <td className="py-4">
                      <p className="font-medium text-white">
                        {incident.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {incident.id} · {incident.time}
                      </p>
                    </td>
                    <td className="py-4 text-slate-400">
                      {incident.service}
                    </td>
                    <td className="py-4">
                      <span className="rounded-full bg-slate-700 px-2 py-1 text-xs capitalize text-slate-300">
                        {incident.severity}
                      </span>
                    </td>
                    <td className="py-4">
                      <Status value={incident.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <MemoryCard />
      </div>
    </div>
  );
}

// --------------------------------------------------
// HINDSIGHT MEMORY CARD
// --------------------------------------------------

function MemoryCard() {
  return (
    <div className="rounded-xl border border-cyan-500/20 bg-[#101a2b] p-5">
      <div className="flex items-center gap-2 text-cyan-400">
        <BrainCircuit size={20} />
        <h3 className="font-semibold text-white">Hindsight Memory</h3>
      </div>

      <p className="mt-2 text-xs text-slate-500">
        Experience-based incident intelligence
      </p>

      <div className="mt-6 rounded-lg border border-slate-800 bg-[#0b1220] p-4">
        <p className="text-xs text-slate-500">Memory system</p>
        <p className="mt-2 flex items-center gap-2 text-sm font-medium text-emerald-400">
          <CheckCircle2 size={16} />
          Connection previously tested
        </p>
      </div>

      <div className="mt-3 rounded-lg border border-slate-800 bg-[#0b1220] p-4">
        <p className="text-xs text-slate-500">
          Previously retrieved experiences
        </p>
        <p className="mt-2 text-2xl font-bold text-white">26</p>
        <p className="mt-1 text-xs text-slate-500">
          From the previous risk-analysis test
        </p>
      </div>

      <div className="mt-4 flex gap-2 text-xs leading-5 text-slate-400">
        <CircleHelp size={16} className="mt-0.5 shrink-0 text-cyan-400" />
        Historical experiences inform AI investigations.
      </div>
    </div>
  );
}

// --------------------------------------------------
// INCIDENT MANAGEMENT + AI INVESTIGATION
// --------------------------------------------------

function IncidentsPage() {
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [investigatingId, setInvestigatingId] = useState<number | null>(null);

  const [investigation, setInvestigation] =
    useState<InvestigationResult | null>(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [title, setTitle] = useState("");
  const [service, setService] = useState("Payment Service");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("medium");

  const loadIncidents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/api/incidents/`);

      if (!response.ok) {
        throw new Error("Could not retrieve incidents from the backend.");
      }

      const data: unknown = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Unexpected incident response from the backend.");
      }

      setIncidents(data as IncidentRecord[]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadIncidents();
  }, [loadIncidents]);

  async function createIncident(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setCreating(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_BASE}/api/incidents/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          service,
          description: description.trim(),
          severity,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Incident creation failed."
        );
      }

      setMessage(`Incident #${data.id} created successfully.`);
      setTitle("");
      setDescription("");
      setInvestigation(null);

      await loadIncidents();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create incident."
      );
    } finally {
      setCreating(false);
    }
  }

  async function investigateIncident(id: number) {
    setInvestigatingId(id);
    setError("");
    setMessage("");
    setInvestigation(null);

    try {
      const response = await fetch(
        `${API_BASE}/api/investigations/${id}`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "AI investigation failed."
        );
      }

      if (!data.investigation) {
        throw new Error("The backend returned no investigation report.");
      }

      setInvestigation(data.investigation as InvestigationResult);
      setMessage(`AI investigation completed for incident #${id}.`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to investigate this incident."
      );
    } finally {
      setInvestigatingId(null);
    }
  }

  async function resolveIncident(id: number) {
    const resolution = window.prompt(
      "Enter the resolution details for this incident:"
    );

    if (!resolution?.trim()) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_BASE}/api/incidents/${id}/resolve`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            resolution: resolution.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Incident resolution failed."
        );
      }

      setMessage(`Incident #${id} marked as resolved.`);
      await loadIncidents();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to resolve incident."
      );
    }
  }

  const activeCount = incidents.filter(
    (item) => item.status.toLowerCase() !== "resolved"
  ).length;

  const resolvedCount = incidents.length - activeCount;

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Incident Management"
        description="Create, investigate and resolve incidents using AI and historical experiences."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Incidents"
          value={String(incidents.length)}
          note="Database records"
          icon={AlertTriangle}
          color="text-cyan-400"
          bg="bg-cyan-400/10"
        />

        <StatCard
          label="Active Incidents"
          value={String(activeCount)}
          note="Require attention"
          icon={Activity}
          color="text-amber-400"
          bg="bg-amber-400/10"
        />

        <StatCard
          label="Resolved Incidents"
          value={String(resolvedCount)}
          note="Marked resolved"
          icon={CheckCircle2}
          color="text-emerald-400"
          bg="bg-emerald-400/10"
        />
      </div>

      {/* CREATE INCIDENT */}

      <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
        <h3 className="font-semibold text-white">Create New Incident</h3>
        <p className="mt-1 text-xs text-slate-500">
          Submit a new incident to the backend database.
        </p>

        <form onSubmit={createIncident} className="mt-5 space-y-4">
          <div>
            <label className="text-sm text-slate-400">Incident Title</label>
            <input
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Database Connection Exhaustion"
              className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-3 text-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm text-slate-400">Service</label>
              <select
                value={service}
                onChange={(event) => setService(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-3 text-white"
              >
                <option value="API Gateway">API Gateway</option>
                <option value="Order Service">Order Service</option>
                <option value="Payment Service">Payment Service</option>
                <option value="Inventory Service">Inventory Service</option>
                <option value="Database">Database</option>
                <option value="Message Queue">Message Queue</option>
              </select>
            </div>

            <div>
              <label className="text-sm text-slate-400">Severity</label>
              <select
                value={severity}
                onChange={(event) => setSeverity(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-3 text-white"
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm text-slate-400">Description</label>
            <textarea
              required
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              placeholder="Describe the incident and its symptoms..."
              className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-3 text-white"
            />
          </div>

          <button
            type="submit"
            disabled={creating}
            className="rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
          >
            {creating ? "Creating..." : "Create Incident"}
          </button>
        </form>
      </div>

      {/* SUCCESS AND ERROR MESSAGES */}

      {message && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-400">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* INCIDENT HISTORY */}

      <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-white">Incident History</h3>
            <p className="mt-1 text-xs text-slate-500">
              Live records from the backend database.
            </p>
          </div>

          <button
            onClick={() => void loadIncidents()}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-cyan-400 hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-cyan-400">
            Loading incidents...
          </p>
        ) : incidents.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No incidents found. Create your first incident above.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {incidents.map((incident) => (
              <div
                key={incident.id}
                className="rounded-lg border border-slate-800 bg-[#0b1220] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-cyan-400">
                      INC-{String(incident.id).padStart(3, "0")}
                    </p>
                    <h4 className="mt-1 font-semibold text-white">
                      {incident.title}
                    </h4>
                    <p className="mt-1 text-sm text-slate-400">
                      {incident.service}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-slate-800 px-3 py-1 text-xs capitalize text-slate-300">
                      {incident.severity}
                    </span>
                    <Status value={incident.status} />
                  </div>
                </div>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {incident.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3">
                  <span className="text-xs text-slate-500">
                    {new Date(incident.created_at).toLocaleString()}
                  </span>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => void investigateIncident(incident.id)}
                      disabled={investigatingId !== null}
                      className="rounded-lg bg-cyan-500/10 px-3 py-2 text-xs font-medium text-cyan-400 hover:bg-cyan-500/20 disabled:opacity-50"
                    >
                      <BrainCircuit size={14} className="mr-1 inline" />
                      {investigatingId === incident.id
                        ? "Investigating..."
                        : "Investigate with AI"}
                    </button>

                    {incident.status.toLowerCase() !== "resolved" && (
                      <button
                        onClick={() => void resolveIncident(incident.id)}
                        className="rounded-lg border border-emerald-500/30 px-3 py-2 text-xs text-emerald-400 hover:bg-emerald-500/10"
                      >
                        <CheckCircle2 size={14} className="mr-1 inline" />
                        Resolve
                      </button>
                    )}
                  </div>
                </div>

                {/* AI INVESTIGATION REPORT */}

                {investigation?.incident.id === incident.id && (
                  <div className="mt-5 space-y-5 border-t border-cyan-500/20 pt-5">
                    <div className="flex items-center gap-2 text-cyan-400">
                      <BrainCircuit size={21} />
                      <h3 className="font-semibold text-white">
                        AI Investigation Report
                      </h3>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-4">
                        <p className="text-xs text-slate-400">
                          Historical Memories Retrieved
                        </p>
                        <p className="mt-2 text-3xl font-bold text-cyan-400">
                          {investigation.memories_used}
                        </p>
                      </div>

                      <div className="rounded-lg border border-slate-700 bg-slate-900/50 p-4">
                        <p className="text-xs text-slate-400">
                          Current Incident Status
                        </p>
                        <p className="mt-2 text-lg font-semibold capitalize text-amber-400">
                          {investigation.incident.status}
                        </p>
                      </div>
                    </div>

                    <div>
                      <h4 className="mb-3 font-semibold text-white">
                        AI Analysis
                      </h4>

                      <div className="max-h-[600px] overflow-y-auto rounded-lg border border-slate-800 bg-[#080d18] p-4">
                        <MarkdownReport
                          content={investigation.ai_investigation}
                        />
                      </div>
                    </div>

                    <div>
                      <h4 className="mb-3 font-semibold text-white">
                        Retrieved Hindsight Experiences
                      </h4>

                      <div className="space-y-2">
                        {investigation.historical_memories
                          .slice(0, 5)
                          .map((memory, index) => (
                            <div
                              key={index}
                              className="rounded-lg border border-slate-800 bg-slate-900/50 p-3 text-sm leading-6 text-slate-400"
                            >
                              <span className="mr-2 text-cyan-400">
                                {index + 1}.
                              </span>
                              {memory}
                            </div>
                          ))}
                      </div>

                      <p className="mt-3 text-xs text-slate-500">
                        Showing up to five of{" "}
                        {investigation.memories_used} retrieved historical
                        memories.
                      </p>
                    </div>

                    <p className="text-xs leading-5 text-amber-400">
                      Recommendations are advisory. Historical resolutions
                      may be operator-reported and require verification.
                      Remediation must be approved by an authorized operator.
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// --------------------------------------------------
// HINDSIGHT MEMORY PAGE
// --------------------------------------------------

function MemoryPage() {
  const operations = [
    {
      title: "Retain",
      description: "Store incident experiences and their outcomes.",
      icon: Database,
    },
    {
      title: "Recall",
      description: "Retrieve relevant historical incidents and resolutions.",
      icon: Search,
    },
    {
      title: "Reflect",
      description: "Analyze experiences to identify useful patterns.",
      icon: BrainCircuit,
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Hindsight Memory Intelligence"
        description="Use historical experiences to inform future incident investigations."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Retrieved Memories"
          value="26"
          note="Previously retrieved"
          icon={BrainCircuit}
          color="text-cyan-400"
          bg="bg-cyan-400/10"
        />
        <StatCard
          label="Memory Operations"
          value="3"
          note="Retain · Recall · Reflect"
          icon={RefreshCw}
          color="text-purple-400"
          bg="bg-purple-400/10"
        />
        <StatCard
          label="Memory Provider"
          value="Hindsight"
          note="Connection previously tested"
          icon={Database}
          color="text-emerald-400"
          bg="bg-emerald-400/10"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {operations.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-slate-800 bg-[#101a2b] p-5"
            >
              <Icon className="text-cyan-400" size={25} />
              <h3 className="mt-4 font-semibold text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
        <h3 className="font-semibold text-white">Historical Experience</h3>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          Previous Payment Service incidents involved database connection
          exhaustion and slow queries. Historical records report that operators
          inspected active connections, identified long-running queries and
          increased the connection pool limit.
        </p>

        <p className="mt-3 text-xs text-slate-500">
          Historical resolution details are operator-reported and have not
          been independently validated.
        </p>
      </div>
    </div>
  );
}

// --------------------------------------------------
// PREDICTIVE RISK ANALYSIS
// --------------------------------------------------

function PredictivePage() {
  const [cpu, setCpu] = useState("65");
  const [memory, setMemory] = useState("70");
  const [db, setDb] = useState("92");
  const [latency, setLatency] = useState("1200");

  const [result, setResult] = useState<RiskResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runAnalysis() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API_BASE}/api/risk/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          service: "Payment Service",
          metrics: {
            cpu_percent: Number(cpu),
            memory_percent: Number(memory),
            db_connection_percent: Number(db),
            query_latency_ms: Number(latency),
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Risk analysis request failed."
        );
      }

      setResult(data.analysis as RiskResult);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  }

  const assessment = result?.risk_assessment;

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Predictive Risk Analysis"
        description="Analyze service metrics using AI and historical Hindsight experiences."
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
          <h3 className="font-semibold text-white">Service Metrics</h3>
          <p className="mt-1 text-xs text-slate-500">
            Enter simulated service metrics for risk evaluation.
          </p>

          {[
            { label: "CPU Utilization (%)", value: cpu, set: setCpu },
            { label: "Memory Utilization (%)", value: memory, set: setMemory },
            {
              label: "Database Connections (%)",
              value: db,
              set: setDb,
            },
            {
              label: "Query Latency (ms)",
              value: latency,
              set: setLatency,
            },
          ].map((field) => (
            <label
              key={field.label}
              className="mt-5 block text-sm text-slate-400"
            >
              {field.label}
              <input
                type="number"
                min="0"
                value={field.value}
                onChange={(event) => field.set(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-3 text-white outline-none focus:border-cyan-500"
              />
            </label>
          ))}

          <button
            onClick={() => void runAnalysis()}
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <BrainCircuit size={18} />
            {loading ? "Analyzing..." : "Analyze Risk"}
          </button>

          {error && (
            <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
          <h3 className="font-semibold text-white">
            Risk Assessment Results
          </h3>

          {!result && !loading && (
            <div className="mt-8 rounded-lg border border-dashed border-slate-700 p-6 text-center">
              <Gauge size={35} className="mx-auto text-cyan-400" />
              <p className="mt-3 text-sm text-slate-300">
                No new analysis yet.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Enter metrics and click Analyze Risk.
              </p>
            </div>
          )}

          {loading && (
            <p className="mt-8 text-center text-sm text-cyan-400">
              AI is evaluating metrics and retrieving historical experiences...
            </p>
          )}

          {assessment && (
            <div className="mt-5 space-y-5">
              <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-5">
                <p className="text-xs text-slate-400">
                  Calculated Risk Score
                </p>

                <p className="mt-2 text-4xl font-bold text-amber-400">
                  {assessment.risk_score} / 100
                </p>

                <p className="mt-2 text-sm capitalize text-amber-400">
                  {assessment.risk_level} Risk · {result.service}
                </p>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-amber-400"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, assessment.risk_score)
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-white">Warning Signals</h4>

                <ul className="mt-3 space-y-2">
                  {assessment.reasons.map((reason, index) => (
                    <li
                      key={index}
                      className="flex gap-2 text-sm text-slate-300"
                    >
                      <AlertTriangle
                        size={16}
                        className="mt-0.5 shrink-0 text-amber-400"
                      />
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-4">
                <p className="text-sm text-cyan-400">Hindsight Memory</p>
                <p className="mt-2 text-2xl font-bold text-white">
                  {result.historical_memories_used}
                </p>
                <p className="text-xs text-slate-400">
                  Historical experiences retrieved for this analysis
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {result?.ai_risk_analysis && (
        <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
          <div className="flex items-center gap-2">
            <BrainCircuit size={20} className="text-cyan-400" />
            <h3 className="font-semibold text-white">
              AI Investigation Report
            </h3>
          </div>

          <div className="mt-5 break-words">
            <MarkdownReport content={result.ai_risk_analysis} />
          </div>
        </div>
      )}

      {result && result.historical_memories.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
          <h3 className="font-semibold text-white">
            Retrieved Historical Experiences
          </h3>

          <ul className="mt-4 space-y-3">
            {result.historical_memories.slice(0, 5).map((memory, index) => (
              <li
                key={index}
                className="rounded-lg border border-slate-800 bg-[#0b1220] p-3 text-sm leading-6 text-slate-400"
              >
                {memory}
              </li>
            ))}
          </ul>

          <p className="mt-3 text-xs text-slate-500">
            Showing up to five retrieved experiences.
          </p>
        </div>
      )}

      <p className="text-xs text-slate-500">
        Prototype assessment uses simulated metrics. Recommendations are
        diagnostic; remediation requires human approval.
      </p>
    </div>
  );
}

// --------------------------------------------------
// SERVICE MAP
// --------------------------------------------------

function ServiceNode({
  name,
  icon: Icon,
  warning = false,
}: {
  name: string;
  icon: ElementType;
  warning?: boolean;
}) {
  return (
    <div
      className={`flex w-full max-w-sm items-center justify-between rounded-xl border p-4 ${
        warning
          ? "border-amber-500/30 bg-amber-500/5"
          : "border-slate-700 bg-[#0b1220]"
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon
          size={19}
          className={warning ? "text-amber-400" : "text-cyan-400"}
        />
        <span className="text-sm font-medium text-white">{name}</span>
      </div>

      <Status value={warning ? "Warning" : "Healthy"} />
    </div>
  );
}

function ServiceMapPage() {
  return (
    <div className="space-y-6">
      <SectionHeading
        title="Service Map"
        description="Explore the simulated e-commerce service architecture."
      />

      <div className="rounded-xl border border-slate-800 bg-[#101a2b] p-5">
        <h3 className="font-semibold text-white">Service Dependencies</h3>

        <div className="mt-6 flex flex-col items-center gap-3">
          <ServiceNode name="API Gateway" icon={Network} />

          <div className="h-7 border-l border-dashed border-cyan-500" />

          <div className="grid w-full gap-3 sm:grid-cols-2">
            <ServiceNode name="Order Service" icon={Server} />
            <ServiceNode name="Payment Service" icon={Zap} warning />
            <ServiceNode name="Inventory Service" icon={Database} />
            <ServiceNode name="Message Queue" icon={Activity} />
          </div>

          <div className="h-7 border-l border-dashed border-cyan-500" />

          <ServiceNode name="Database" icon={Database} warning />
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Illustrative architecture. Live dependency discovery is not configured.
      </p>
    </div>
  );
}

// --------------------------------------------------
// SETTINGS
// --------------------------------------------------

function SettingsPage() {
  const configuration = [
    ["Application", "RecallOps AI"],
    ["Version", "1.0.0"],
    ["Backend", "FastAPI · Port 8000"],
    ["Frontend", "React + TypeScript · Port 5173"],
    ["Database", "SQLite prototype"],
    ["AI Provider", "Groq"],
    ["Memory Provider", "Hindsight"],
  ];

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Settings"
        description="Platform information and integration configuration."
      />

      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#101a2b] p-5">
        <h3 className="font-semibold text-white">Platform Configuration</h3>

        {configuration.map(([label, value]) => (
          <div
            key={label}
            className="flex flex-wrap justify-between gap-2 border-b border-slate-800 py-3 text-sm"
          >
            <span className="text-slate-400">{label}</span>
            <span className="text-white">{value}</span>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">
        <div className="flex items-center gap-2 text-emerald-400">
          <CheckCircle2 size={20} />
          <span className="font-semibold">Application foundation ready</span>
        </div>

        <p className="mt-2 text-sm text-slate-400">
          Backend incident APIs, predictive risk analysis and AI investigation
          are available. Live infrastructure monitoring remains a development
          item.
        </p>
      </div>
    </div>
  );
}

// --------------------------------------------------
// MAIN APPLICATION
// --------------------------------------------------

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  function renderPage() {
    switch (activePage) {
      case "Incidents":
        return <IncidentsPage />;

      case "Hindsight Memory":
        return <MemoryPage />;

      case "Predictive Analysis":
        return <PredictivePage />;

      case "Service Map":
        return <ServiceMapPage />;

      case "Settings":
        return <SettingsPage />;

      default:
        return <DashboardPage />;
    }
  }

  return (
    <div className="min-h-screen bg-[#080d18] text-slate-200">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-slate-800 bg-[#0b1220] lg:flex lg:flex-col">
        <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
          <div className="rounded-xl bg-cyan-500/15 p-2 text-cyan-400">
            <BrainCircuit size={25} />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-wide text-white">
              RecallOps AI
            </h1>
            <p className="text-xs text-slate-500">
              Intelligent Incident Response
            </p>
          </div>
        </div>

        <div className="px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Workspace
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  onClick={() => setActivePage(item.name)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${
                    activePage === item.name
                      ? "bg-cyan-500/10 font-medium text-cyan-400"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon size={18} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-800 p-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <div className="flex items-center gap-2 text-xs text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Platform Online
            </div>
            <p className="mt-2 text-xs text-slate-500">
              RecallOps AI · v1.0.0
            </p>
          </div>
        </div>
      </aside>

      <main className="lg:ml-64">
        <header className="flex min-h-20 items-center justify-between gap-3 border-b border-slate-800 bg-[#0b1220]/80 px-5 py-4 md:px-8">
          <div>
            <p className="text-xs text-slate-500">
              Workspace / {activePage}
            </p>
            <h2 className="mt-1 text-xl font-semibold text-white">
              {activePage}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-400 sm:flex">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Demo Environment
            </span>

            <div className="flex items-center gap-2 text-sm text-slate-300">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-500/20 font-semibold text-cyan-400">
                A
              </div>
              Admin
              <ChevronDown size={14} />
            </div>
          </div>
        </header>

        <div className="space-y-7 p-5 md:p-8">
          {renderPage()}

          <footer className="flex flex-col justify-between gap-2 border-t border-slate-800 pt-5 text-xs text-slate-600 sm:flex-row">
            <p>RecallOps AI · Self-Learning Incident Response Platform</p>
            <p>Hackathon Prototype · Simulated Service Metrics</p>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
