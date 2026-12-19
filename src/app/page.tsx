
"use client";

import { useState } from "react";
import {
  Activity,
  ArrowRight,
  Cloud,
  Database,
  DollarSign,
  Server,
  ShieldCheck,
  TrendingUp,
  Zap,
} from "lucide-react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const traffic = [
  30, 25, 20, 18, 25, 45, 80, 120, 160, 190, 210, 230,
  220, 200, 180, 170, 190, 240, 280, 260, 200, 130, 80, 45,
];

type CostItem = {
  model: string;
  compute: number;
  storage: number;
  transfer: number;
  total: number;
};

type HourlyData = {
  hour: number;
  requests: number;
  desiredInstances: number;
  availableInstances: number;
};

type EstimateResult = {
  success: boolean;
  recommendation: {
    serviceModel: string;
    deploymentModel: string;
  };
  costs: CostItem[];
  elasticity: {
    hourly: HourlyData[];
    peakInstances: number;
    scaledInstanceHours: number;
    fixedInstanceHours: number;
    wastePercentage: number;
    savingsPerDay: number;
    slaBreachHours: number;
  };
};

export default function Home() {
  const [users, setUsers] = useState(500);
  const [storage, setStorage] = useState(100);
  const [dataOut, setDataOut] = useState(50);
  const [osControl, setOsControl] = useState(false);
  const [campusData, setCampusData] = useState(false);

  const [apiResult, setApiResult] = useState<EstimateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  async function runEstimate() {
    setLoading(true);
    setApiError("");

    try {
      const response = await fetch("/api/estimate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          users,
          storageGB: storage,
          dataOutGB: dataOut,
          osControl,
          campusData,
          traffic,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Calculation failed");
      }

      setApiResult(data);
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : "Unable to calculate cloud estimate"
      );
    } finally {
      setLoading(false);
    }
  }

  const hours = traffic.map((requests, hour) => ({
    hour: `${String(hour).padStart(2, "0")}:00`,
    requests,
    desiredInstances: Math.max(1, Math.ceil(requests / 105)),
  }));

  const peakRequests = Math.max(...traffic);

  const localPeakInstances = Math.max(
    ...hours.map((item) => item.desiredInstances)
  );

  const chartData = apiResult
    ? apiResult.elasticity.hourly.map((item) => ({
        hour: `${String(item.hour).padStart(2, "0")}:00`,
        requests: item.requests,
        desiredInstances: item.desiredInstances,
        availableInstances: item.availableInstances,
      }))
    : hours.map((item) => ({
        ...item,
        availableInstances: item.desiredInstances,
      }));

  const peakInstances =
    apiResult?.elasticity.peakInstances ?? localPeakInstances;

  const savings = apiResult?.elasticity.savingsPerDay ?? 0;
  const waste = apiResult?.elasticity.wastePercentage ?? 0;

  const bestService =
    apiResult?.recommendation.serviceModel ??
    (osControl ? "IaaS" : "PaaS");

  const bestDeployment =
    apiResult?.recommendation.deploymentModel ??
    (campusData ? "Private Cloud" : "Public Cloud");

  const storageCost = storage * 2;
  const transferCost = dataOut * 5;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      {/* Authentication navigation */}
      <div className="flex items-center justify-end gap-4 px-6 py-4">
        <a
          href="/auth/sign-in"
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-500"
        >
          Sign In
        </a>

        <a
          href="/auth/sign-up"
          className="rounded-lg border border-slate-400 px-4 py-2 text-white hover:bg-slate-800"
        >
          Sign Up
        </a>
      </div>

      <header className="border-b border-slate-800 px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-500 p-2 text-slate-950">
              <Cloud size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold">CloudWise</h1>
              <p className="text-xs text-slate-400">
                Intelligent Cloud Advisor
              </p>
            </div>
          </div>

          <span className="rounded-full border border-emerald-500/40 px-3 py-1 text-xs text-emerald-400">
            Live Simulator
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl space-y-8 px-6 py-10">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-cyan-400">
            Cloud decision intelligence
          </p>

          <h2 className="text-4xl font-bold tracking-tight md:text-5xl">
            Make smarter{" "}
            <span className="text-cyan-400">cloud decisions.</span>
          </h2>

          <p className="mt-3 max-w-2xl text-slate-400">
            Model your workload, compare cloud costs, and understand how
            elastic scaling can reduce infrastructure waste.
          </p>
        </div>

        {/* Dashboard metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: "Peak traffic",
              value: `${peakRequests} req/s`,
              icon: Activity,
            },
            {
              title: "Peak instances",
              value: `${peakInstances}`,
              icon: Server,
            },
            {
              title: "Estimated savings",
              value: apiResult
                ? `₹${Math.round(savings * 30).toLocaleString("en-IN")}`
                : "Calculate first",
              icon: TrendingUp,
            },
            {
              title: "Overprovisioning waste",
              value: apiResult ? `${waste}%` : "Calculate first",
              icon: Zap,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
              >
                <Icon className="mb-4 text-cyan-400" />
                <p className="text-sm text-slate-400">{item.title}</p>
                <p className="mt-1 text-2xl font-bold">{item.value}</p>
              </div>
            );
          })}
        </div>

        {/* Workload and recommendation */}
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="mb-1 text-xl font-semibold">
              Workload configuration
            </h3>

            <p className="mb-6 text-sm text-slate-400">
              Adjust your infrastructure requirements.
            </p>

            <div className="space-y-5">
              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">
                  Expected users
                </span>
                <input
                  type="number"
                  min="1"
                  value={users}
                  onChange={(e) =>
                    setUsers(Math.max(1, Number(e.target.value)))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-cyan-400"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">
                  Storage (GB)
                </span>
                <input
                  type="number"
                  min="0"
                  value={storage}
                  onChange={(e) =>
                    setStorage(Math.max(0, Number(e.target.value)))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-cyan-400"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">
                  Monthly data transfer out (GB)
                </span>
                <input
                  type="number"
                  min="0"
                  value={dataOut}
                  onChange={(e) =>
                    setDataOut(Math.max(0, Number(e.target.value)))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-cyan-400"
                />
              </label>

              <label className="flex items-center gap-3 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={osControl}
                  onChange={(e) => setOsControl(e.target.checked)}
                  className="accent-cyan-400"
                />
                Require OS-level control
              </label>

              <label className="flex items-center gap-3 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={campusData}
                  onChange={(e) => setCampusData(e.target.checked)}
                  className="accent-cyan-400"
                />
                Data must stay on campus
              </label>

              <button
                onClick={runEstimate}
                disabled={loading}
                className="w-full rounded-xl bg-cyan-500 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Calculating..." : "Calculate Cloud Estimate"}
              </button>

              {apiError && (
                <p className="text-sm text-red-400">{apiError}</p>
              )}

              {apiResult && (
                <p className="text-sm text-emerald-400">
                  Estimate successfully calculated using the CloudWise API.
                </p>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-cyan-500/30 bg-slate-900 p-6">
            <div className="mb-5 flex items-center gap-2">
              <ShieldCheck className="text-cyan-400" />
              <h3 className="text-xl font-semibold">
                Cloud recommendation
              </h3>
            </div>

            <div className="space-y-5">
              <div>
                <p className="text-sm text-slate-400">
                  Recommended service model
                </p>
                <p className="mt-1 text-2xl font-bold text-cyan-400">
                  {bestService}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-400">
                  Recommended deployment model
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {bestDeployment}
                </p>
              </div>

              <div className="rounded-xl bg-slate-950 p-4 text-sm leading-6 text-slate-300">
                {campusData
                  ? "Your campus data residency requirement supports a Private Cloud recommendation."
                  : osControl
                    ? "Your need for operating-system control supports an IaaS recommendation."
                    : "PaaS reduces infrastructure management while supporting application scaling."}
              </div>
            </div>
          </section>
        </div>

        {/* Elasticity simulator */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-6 flex items-center gap-3">
            <Activity className="text-cyan-400" />
            <div>
              <h3 className="text-xl font-semibold">
                24-hour elasticity simulator
              </h3>
              <p className="text-sm text-slate-400">
                Traffic, desired instances and available instances.
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis
                  dataKey="hour"
                  stroke="#94a3b8"
                  tick={{ fontSize: 11 }}
                  interval={2}
                />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    background: "#0f172a",
                    border: "1px solid #334155",
                    borderRadius: "10px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="requests"
                  name="Requests/sec"
                  stroke="#22d3ee"
                  fill="#0891b2"
                  fillOpacity={0.2}
                />
                <Area
                  type="stepAfter"
                  dataKey="desiredInstances"
                  name="Desired instances"
                  stroke="#a78bfa"
                  fill="#8b5cf6"
                  fillOpacity={0.12}
                />
                {apiResult && (
                  <Area
                    type="stepAfter"
                    dataKey="availableInstances"
                    name="Available instances"
                    stroke="#34d399"
                    fill="#10b981"
                    fillOpacity={0.1}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {apiResult && (
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-950 p-4">
                <p className="text-sm text-slate-400">SLA breach hours</p>
                <p className="mt-1 text-xl font-bold">
                  {apiResult.elasticity.slaBreachHours}
                </p>
              </div>

              <div className="rounded-xl bg-slate-950 p-4">
                <p className="text-sm text-slate-400">
                  Scaled instance-hours
                </p>
                <p className="mt-1 text-xl font-bold">
                  {apiResult.elasticity.scaledInstanceHours}
                </p>
              </div>

              <div className="rounded-xl bg-slate-950 p-4">
                <p className="text-sm text-slate-400">
                  Daily scaling savings
                </p>
                <p className="mt-1 text-xl font-bold">
                  ₹{apiResult.elasticity.savingsPerDay.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Cost comparison */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5 flex items-center gap-3">
            <DollarSign className="text-cyan-400" />
            <div>
              <h3 className="text-xl font-semibold">
                Monthly cloud cost comparison
              </h3>
              <p className="text-sm text-slate-400">
                30-day simulated estimates based on the ABES Cloud rate card.
              </p>
            </div>
          </div>

          {apiResult ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-slate-400">
                  <tr className="border-b border-slate-700">
                    <th className="py-3">Cloud model</th>
                    <th className="py-3 text-right">Compute</th>
                    <th className="py-3 text-right">Storage</th>
                    <th className="py-3 text-right">Transfer</th>
                    <th className="py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {apiResult.costs.map((cost) => (
                    <tr
                      key={cost.model}
                      className="border-b border-slate-800"
                    >
                      <td className="py-4 font-medium">{cost.model}</td>
                      <td className="py-4 text-right">
                        ₹{Math.round(cost.compute).toLocaleString("en-IN")}
                      </td>
                      <td className="py-4 text-right">
                        ₹{Math.round(cost.storage).toLocaleString("en-IN")}
                      </td>
                      <td className="py-4 text-right">
                        ₹{Math.round(cost.transfer).toLocaleString("en-IN")}
                      </td>
                      <td className="py-4 text-right font-bold text-cyan-400">
                        ₹{Math.round(cost.total).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-xl bg-slate-950 p-6 text-center">
              <DollarSign className="mx-auto mb-3 text-cyan-400" />
              <p className="font-semibold">
                Your cost comparison is waiting.
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Configure your workload and click Calculate Cloud Estimate
                to generate the complete monthly cost breakdown.
              </p>
            </div>
          )}

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-950 p-4">
              <p className="text-sm text-slate-400">Storage cost</p>
              <p className="mt-1 text-xl font-bold">
                ₹{storageCost.toLocaleString("en-IN")}/month
              </p>
            </div>

            <div className="rounded-xl bg-slate-950 p-4">
              <p className="text-sm text-slate-400">
                Data transfer cost
              </p>
              <p className="mt-1 text-xl font-bold">
                ₹{transferCost.toLocaleString("en-IN")}/month
              </p>
            </div>
          </div>
        </section>

        {/* Decision engine */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex items-center gap-3">
            <Database className="text-cyan-400" />
            <h3 className="text-xl font-semibold">
              CloudWise decision engine
            </h3>
          </div>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            CloudWise evaluates workload requirements using the ABES Cloud
            rate card, a 70% target utilisation and a minimum of one
            instance. Its API generates cloud cost comparisons and
            one-hour scale-up delay analysis.
          </p>

          <div className="mt-5 flex items-center gap-2 text-sm text-cyan-400">
            Explore your cloud architecture
            <ArrowRight size={16} />
          </div>
        </section>

        <footer className="pb-5 text-center text-xs text-slate-500">
          CloudWise · Cloud Cost & Elasticity Advisor · Hackathon Prototype
        </footer>
      </section>
    </main>
  );
}
