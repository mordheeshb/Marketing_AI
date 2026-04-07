"use client";

import React, { useState, useMemo } from "react";
import {
  DollarSign, TrendingUp, TrendingDown, CreditCard,
  Download, Calendar, Filter, Building2, FileText,
} from "lucide-react";
import { toast } from "react-hot-toast";

// ─── Data ─────────────────────────────────────────────────────────────────────

const ALL_TRANSACTIONS = [
  // Apr 2026
  { id: "TXN-0041", company: "Stripe Inc",      plan: "Enterprise", type: "Recurring", date: "2026-04-01", amount: 28000, status: "Paid",    works: 142 },
  { id: "TXN-0042", company: "Vercel Corp",      plan: "Pro",        type: "Recurring", date: "2026-04-01", amount: 12400, status: "Paid",    works: 98  },
  { id: "TXN-0043", company: "Linear App",       plan: "Pro",        type: "Recurring", date: "2026-04-02", amount: 5600,  status: "Pending", works: 63  },
  { id: "TXN-0044", company: "Nexus Gaming",     plan: "Starter",    type: "Recurring", date: "2026-04-02", amount: 4800,  status: "Paid",    works: 44  },
  { id: "TXN-0045", company: "Orbit Studios",    plan: "Starter",    type: "Upgrade",   date: "2026-04-03", amount: 1800,  status: "Paid",    works: 21  },
  { id: "TXN-0046", company: "Acme Logistics",   plan: "Starter",    type: "Recurring", date: "2026-04-03", amount: 1200,  status: "Failed",  works: 9   },
  // Mar 2026
  { id: "TXN-0035", company: "Stripe Inc",       plan: "Enterprise", type: "Recurring", date: "2026-03-01", amount: 28000, status: "Paid",    works: 135 },
  { id: "TXN-0036", company: "Vercel Corp",       plan: "Pro",        type: "Recurring", date: "2026-03-01", amount: 12400, status: "Paid",    works: 91  },
  { id: "TXN-0037", company: "Linear App",        plan: "Pro",        type: "Recurring", date: "2026-03-02", amount: 5600,  status: "Paid",    works: 55  },
  { id: "TXN-0038", company: "Nexus Gaming",      plan: "Starter",    type: "Recurring", date: "2026-03-02", amount: 4800,  status: "Paid",    works: 38  },
  { id: "TXN-0039", company: "Orbit Studios",     plan: "Starter",    type: "Recurring", date: "2026-03-03", amount: 1800,  status: "Paid",    works: 17  },
  { id: "TXN-0040", company: "Acme Logistics",    plan: "Starter",    type: "Recurring", date: "2026-03-03", amount: 1200,  status: "Paid",    works: 8   },
  // Feb 2026
  { id: "TXN-0029", company: "Stripe Inc",        plan: "Enterprise", type: "Recurring", date: "2026-02-01", amount: 28000, status: "Paid",    works: 128 },
  { id: "TXN-0030", company: "Vercel Corp",        plan: "Pro",        type: "Recurring", date: "2026-02-01", amount: 12400, status: "Paid",    works: 84  },
  { id: "TXN-0031", company: "Linear App",         plan: "Pro",        type: "Recurring", date: "2026-02-02", amount: 5600,  status: "Paid",    works: 49  },
  { id: "TXN-0032", company: "Nexus Gaming",       plan: "Starter",    type: "Recurring", date: "2026-02-02", amount: 4800,  status: "Paid",    works: 31  },
  { id: "TXN-0033", company: "Orbit Studios",      plan: "Starter",    type: "Recurring", date: "2026-02-03", amount: 1800,  status: "Paid",    works: 14  },
  { id: "TXN-0034", company: "Acme Logistics",     plan: "Starter",    type: "Recurring", date: "2026-02-03", amount: 1200,  status: "Failed",  works: 5   },
  // Jan 2026
  { id: "TXN-0023", company: "Stripe Inc",         plan: "Enterprise", type: "Recurring", date: "2026-01-01", amount: 24000, status: "Paid",    works: 110 },
  { id: "TXN-0024", company: "Vercel Corp",         plan: "Pro",        type: "Recurring", date: "2026-01-01", amount: 10800, status: "Paid",    works: 76  },
  { id: "TXN-0025", company: "Linear App",          plan: "Pro",        type: "Recurring", date: "2026-01-02", amount: 5600,  status: "Paid",    works: 42  },
  { id: "TXN-0026", company: "Nexus Gaming",        plan: "Starter",    type: "Recurring", date: "2026-01-02", amount: 4800,  status: "Paid",    works: 24  },
  { id: "TXN-0027", company: "Orbit Studios",       plan: "Starter",    type: "Recurring", date: "2026-01-03", amount: 1800,  status: "Paid",    works: 10  },
  { id: "TXN-0028", company: "Acme Logistics",      plan: "Starter",    type: "Recurring", date: "2026-01-03", amount: 1200,  status: "Pending", works: 4   },
];

type FilterMode = "monthly" | "yearly";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

const statusStyle: Record<string, string> = {
  Paid:    "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  Pending: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
  Failed:  "text-red-400 bg-red-500/10 border-red-500/20",
};

const statusDot: Record<string, string> = {
  Paid: "#34d399", Pending: "#facc15", Failed: "#f87171",
};

function fmtMoney(n: number) {
  return "$" + n.toLocaleString("en-US");
}

// ─── Report HTML Generator ────────────────────────────────────────────────────

function generateReportHtml(
  transactions: typeof ALL_TRANSACTIONS,
  period: string,
  mode: FilterMode
) {
  const totalRevenue = transactions.filter(t => t.status === "Paid").reduce((s, t) => s + t.amount, 0);
  const totalTx = transactions.length;
  const companies = Array.from(new Set(transactions.map(t => t.company)));

  // Per-company summary
  const companySummary = companies.map(name => {
    const txs = transactions.filter(t => t.company === name);
    const paid = txs.filter(t => t.status === "Paid").reduce((s, t) => s + t.amount, 0);
    const works = Math.max(...txs.map(t => t.works));
    const plan = txs[0]?.plan ?? "";
    const statuses = [...new Set(txs.map(t => t.status))];
    const mainStatus = statuses.includes("Paid") ? "Paid" : statuses.includes("Pending") ? "Pending" : "Failed";
    return { name, plan, paid, works, txCount: txs.length, mainStatus };
  });

  const txRows = transactions.map(t => `
    <tr>
      <td>${t.id}</td>
      <td><strong>${t.company}</strong></td>
      <td>${t.plan}</td>
      <td>${t.type}</td>
      <td>${new Date(t.date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</td>
      <td style="text-align:right;font-weight:700;color:${t.status === "Paid" ? "#059669" : t.status === "Pending" ? "#d97706" : "#dc2626"}">${t.status === "Failed" ? "–" : fmtMoney(t.amount)}</td>
      <td style="text-align:center"><span style="padding:3px 10px;border-radius:999px;font-size:10px;font-weight:700;text-transform:uppercase;background:${t.status === "Paid" ? "#d1fae5" : t.status === "Pending" ? "#fef3c7" : "#fee2e2"};color:${t.status === "Paid" ? "#065f46" : t.status === "Pending" ? "#92400e" : "#991b1b"}">${t.status}</span></td>
    </tr>`).join("");

  const companyRows = companySummary.map(c => `
    <tr>
      <td><strong>${c.name}</strong></td>
      <td>${c.plan}</td>
      <td style="text-align:center;font-weight:700">${c.works}</td>
      <td style="text-align:center">${c.txCount}</td>
      <td style="text-align:right;font-weight:700;color:#059669">${fmtMoney(c.paid)}</td>
      <td style="text-align:center"><span style="padding:3px 10px;border-radius:999px;font-size:10px;font-weight:700;text-transform:uppercase;background:${c.mainStatus === "Paid" ? "#d1fae5" : c.mainStatus === "Pending" ? "#fef3c7" : "#fee2e2"};color:${c.mainStatus === "Paid" ? "#065f46" : c.mainStatus === "Pending" ? "#92400e" : "#991b1b"}">${c.mainStatus}</span></td>
    </tr>`).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>SIDAZ-M Revenue Report — ${period}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; color: #111; background: #fff; padding: 40px 48px; }
    
    /* Header */
    .header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 24px; border-bottom: 3px solid #111; margin-bottom: 32px; }
    .logo-block { display: flex; align-items: center; gap: 14px; }
    .logo-icon { width: 48px; height: 48px; background: #111; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
    .logo-icon svg { width: 28px; height: 28px; fill: white; }
    .company-name { font-size: 26px; font-weight: 900; letter-spacing: -0.5px; color: #111; }
    .company-tagline { font-size: 11px; color: #666; margin-top: 2px; letter-spacing: 0.05em; text-transform: uppercase; }
    .report-meta { text-align: right; }
    .report-title { font-size: 18px; font-weight: 800; color: #111; }
    .report-period { font-size: 13px; color: #555; margin-top: 4px; }
    .report-generated { font-size: 11px; color: #888; margin-top: 4px; }
    
    /* Summary cards */
    .summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 36px; }
    .summary-card { border: 1.5px solid #e5e7eb; border-radius: 10px; padding: 16px 20px; }
    .summary-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; color: #888; font-weight: 700; margin-bottom: 6px; }
    .summary-value { font-size: 24px; font-weight: 900; color: #111; }
    .summary-sub { font-size: 11px; color: #666; margin-top: 4px; }

    /* Section headings */
    .section-title { font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #111; border-bottom: 1.5px solid #e5e7eb; padding-bottom: 8px; margin-bottom: 14px; margin-top: 36px; }

    /* Tables */
    table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
    thead tr { background: #f9fafb; }
    th { padding: 10px 12px; text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; color: #666; font-weight: 700; border-bottom: 1.5px solid #e5e7eb; }
    td { padding: 10px 12px; border-bottom: 1px solid #f3f4f6; vertical-align: middle; }
    tr:last-child td { border-bottom: none; }
    tr:hover td { background: #fafafa; }
    
    /* Footer */
    .footer { margin-top: 48px; padding-top: 16px; border-top: 1px solid #e5e7eb; display: flex; justify-content: space-between; font-size: 11px; color: #888; }
    
    @media print {
      body { padding: 20px 28px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>

  <!-- Header -->
  <div class="header">
    <div class="logo-block">
      <div class="logo-icon">
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
        </svg>
      </div>
      <div>
        <div class="company-name">SIDAZ-M</div>
        <div class="company-tagline">AI Marketing Intelligence Platform</div>
      </div>
    </div>
    <div class="report-meta">
      <div class="report-title">${mode === "monthly" ? "Monthly" : "Annual"} Revenue Report</div>
      <div class="report-period">Period: <strong>${period}</strong></div>
      <div class="report-generated">Generated: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}</div>
    </div>
  </div>

  <!-- Summary -->
  <div class="summary-grid">
    <div class="summary-card">
      <div class="summary-label">Total Revenue</div>
      <div class="summary-value">${fmtMoney(totalRevenue)}</div>
      <div class="summary-sub">Paid transactions only</div>
    </div>
    <div class="summary-card">
      <div class="summary-label">Total Transactions</div>
      <div class="summary-value">${totalTx}</div>
      <div class="summary-sub">${transactions.filter(t => t.status === "Paid").length} paid · ${transactions.filter(t => t.status === "Pending").length} pending · ${transactions.filter(t => t.status === "Failed").length} failed</div>
    </div>
    <div class="summary-card">
      <div class="summary-label">Active Companies</div>
      <div class="summary-value">${companies.length}</div>
      <div class="summary-sub">Total works done: ${companySummary.reduce((s, c) => s + c.works, 0)}</div>
    </div>
  </div>

  <!-- Per-Company Breakdown -->
  <div class="section-title">Company Work &amp; Revenue Breakdown</div>
  <table>
    <thead>
      <tr>
        <th>Company</th>
        <th>Plan</th>
        <th style="text-align:center">Works Completed</th>
        <th style="text-align:center">Invoices</th>
        <th style="text-align:right">Revenue Paid</th>
        <th style="text-align:center">Status</th>
      </tr>
    </thead>
    <tbody>${companyRows}</tbody>
  </table>

  <!-- Payment List -->
  <div class="section-title">Payment Transaction List</div>
  <table>
    <thead>
      <tr>
        <th>Invoice ID</th>
        <th>Company</th>
        <th>Plan</th>
        <th>Type</th>
        <th>Date</th>
        <th style="text-align:right">Amount</th>
        <th style="text-align:center">Status</th>
      </tr>
    </thead>
    <tbody>${txRows}</tbody>
  </table>

  <!-- Footer -->
  <div class="footer">
    <span>SIDAZ-M — Confidential Revenue Report</span>
    <span>© ${new Date().getFullYear()} SIDAZ-M Intelligence Platform. All rights reserved.</span>
  </div>

  <script>
    window.onload = () => { window.print(); }
  </script>
</body>
</html>`;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminRevenuePage() {
  const [filterMode, setFilterMode] = useState<FilterMode>("monthly");
  const [selectedMonth, setSelectedMonth] = useState(3); // April (0-indexed)
  const [selectedYear, setSelectedYear] = useState(2026);

  // Filter transactions by period
  const filteredTransactions = useMemo(() => {
    return ALL_TRANSACTIONS.filter(t => {
      const d = new Date(t.date);
      if (filterMode === "monthly") {
        return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
      }
      return d.getFullYear() === selectedYear;
    });
  }, [filterMode, selectedMonth, selectedYear]);

  const totalRevenue = filteredTransactions.filter(t => t.status === "Paid").reduce((s, t) => s + t.amount, 0);
  const totalPending = filteredTransactions.filter(t => t.status === "Pending").reduce((s, t) => s + t.amount, 0);

  const periodLabel = filterMode === "monthly"
    ? `${MONTHS[selectedMonth]} ${selectedYear}`
    : `Full Year ${selectedYear}`;

  const handleDownload = () => {
    if (filteredTransactions.length === 0) {
      toast.error("No data for the selected period.");
      return;
    }
    const html = generateReportHtml(filteredTransactions, periodLabel, filterMode);
    const win = window.open("", "_blank", "width=900,height=700");
    win?.document.write(html);
    win?.document.close();
    toast.success(`Report opened — press Ctrl+P / ⌘P to save as PDF.`);
  };

  const months = ["Oct","Nov","Dec","Jan","Feb","Mar","Apr"];
  const values = [420, 510, 480, 590, 610, 680, 643];
  const maxVal = Math.max(...values);

  return (
    <div className="space-y-10 pb-20">
      {/* Header */}
      <div className="border-b border-[var(--border)] pb-8">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-red-500/10 border border-red-500/20 mb-2 mt-4">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-red-400">Admin Oversight Mode</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white leading-none">
          Revenue <span className="text-white/20">/ Intelligence</span>
        </h1>
        <p className="text-white/40 text-sm font-medium tracking-tight mt-2">
          Real-time financial metrics and subscription analytics across all tenants.
        </p>
      </div>

      {/* ── Report Download Controls ── */}
      <div className="premium-card p-6 border-white/5">
        <div className="flex flex-col md:flex-row md:items-center gap-5">
          <div className="flex items-center gap-2 text-white/40">
            <FileText className="w-4 h-4 text-red-400" />
            <span className="text-xs font-bold uppercase tracking-widest">Generate Revenue Report</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:ml-auto">
            {/* Mode Toggle */}
            <div className="flex items-center gap-1 bg-white/[0.04] border border-white/10 rounded-lg p-1">
              {(["monthly", "yearly"] as FilterMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setFilterMode(m)}
                  className={`px-4 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all ${
                    filterMode === m ? "bg-red-500/20 text-red-400 border border-red-500/20" : "text-white/30 hover:text-white"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* Month selector (monthly only) */}
            {filterMode === "monthly" && (
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="h-9 px-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-xs font-bold outline-none cursor-pointer"
              >
                {MONTHS.map((m, i) => (
                  <option key={m} value={i} className="bg-[#0a0a0a]">{m}</option>
                ))}
              </select>
            )}

            {/* Year selector */}
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="h-9 px-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-xs font-bold outline-none cursor-pointer"
            >
              {[2024, 2025, 2026].map(y => (
                <option key={y} value={y} className="bg-[#0a0a0a]">{y}</option>
              ))}
            </select>

            {/* Download button */}
            <button
              onClick={handleDownload}
              className="h-9 flex items-center gap-2 px-5 bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold uppercase tracking-widest rounded-lg hover:bg-red-500/20 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download {periodLabel}
            </button>
          </div>
        </div>

        {/* Period summary */}
        <div className="mt-5 pt-5 border-t border-white/5 flex flex-wrap gap-6">
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-white/25 mb-1">Period</p>
            <p className="text-sm font-bold text-white">{periodLabel}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-white/25 mb-1">Transactions</p>
            <p className="text-sm font-bold text-white">{filteredTransactions.length}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-white/25 mb-1">Revenue (Paid)</p>
            <p className="text-sm font-bold text-emerald-400">{fmtMoney(totalRevenue)}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-white/25 mb-1">Pending</p>
            <p className="text-sm font-bold text-yellow-400">{fmtMoney(totalPending)}</p>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "MRR", value: "$642,850", icon: DollarSign, trend: "+12.4%", up: true },
          { label: "ARR Run Rate", value: "$7.7M", icon: TrendingUp, trend: "+18.1%", up: true },
          { label: "Avg Revenue / Company", value: "$515", icon: CreditCard, trend: "+3.2%", up: true },
          { label: "Churn Rate", value: "1.8%", icon: TrendingDown, trend: "-0.4%", up: false },
        ].map((m, i) => (
          <div key={i} className="premium-card p-6 border-white/5 space-y-6">
            <div className="flex justify-between items-start">
              <div className="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <m.icon className="w-5 h-5 text-red-400" />
              </div>
              <span className={`text-[10px] font-bold tracking-wider flex items-center gap-1 ${m.up ? "text-emerald-400" : "text-red-400"}`}>
                {m.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {m.trend}
              </span>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-white/40 mb-1">{m.label}</p>
              <h3 className="text-3xl font-black text-white tracking-tight">{m.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Bar Chart */}
      <div className="premium-card p-8 border-white/5 space-y-6">
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <h2 className="text-lg font-bold text-white tracking-tight">Monthly Recurring Revenue</h2>
          <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">Last 7 months</span>
        </div>
        <div className="flex items-end gap-4 h-40 pt-4">
          {months.map((month, i) => {
            const pct = (values[i] / maxVal) * 100;
            return (
              <div key={month} className="flex-1 flex flex-col items-center gap-2 group">
                <span className="text-[9px] font-bold text-white/0 group-hover:text-white/60 transition-colors tabular-nums">${values[i]}K</span>
                <div className="w-full rounded-t-sm bg-white/5 border border-white/5 relative overflow-hidden" style={{ height: "100px" }}>
                  <div
                    className={`absolute bottom-0 left-0 right-0 rounded-t-sm transition-all duration-500 ${i === months.length - 1 ? "bg-red-500/60" : "bg-white/10"} group-hover:bg-red-500/40`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">{month}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Company Work Summary */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white tracking-tight border-b border-[var(--border)] pb-4">
          Company Work &amp; Revenue — {periodLabel}
        </h2>
        <div className="premium-card overflow-hidden border-white/5">
          {filteredTransactions.length === 0 ? (
            <div className="p-12 text-center text-white/30">
              <Calendar className="w-8 h-8 mx-auto mb-3 text-white/10" />
              <p className="text-sm font-medium">No data for {periodLabel}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-medium">
                <thead className="border-b border-white/5 bg-white/[0.02]">
                  <tr>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-white/20">Company</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-white/20">Plan</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-white/20 text-center">Works Done</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-white/20 text-right">Revenue</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-white/20 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {Array.from(new Set(filteredTransactions.map(t => t.company))).map(name => {
                    const txs = filteredTransactions.filter(t => t.company === name);
                    const paid = txs.filter(t => t.status === "Paid").reduce((s, t) => s + t.amount, 0);
                    const works = Math.max(...txs.map(t => t.works));
                    const plan = txs[0]?.plan ?? "";
                    const mainStatus = txs.some(t => t.status === "Paid") ? "Paid" : txs.some(t => t.status === "Pending") ? "Pending" : "Failed";
                    return (
                      <tr key={name} className="group hover:bg-white/[0.02] transition-colors">
                        <td className="p-5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold text-white group-hover:bg-red-500 transition-colors">
                              {name.charAt(0)}
                            </div>
                            <span className="text-sm font-bold text-white">{name}</span>
                          </div>
                        </td>
                        <td className="p-5 text-xs font-bold text-white/40 uppercase tracking-widest">{plan}</td>
                        <td className="p-5 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <Building2 className="w-3.5 h-3.5 text-white/20" />
                            <span className="text-sm font-black text-white tabular-nums">{works}</span>
                            <span className="text-[10px] text-white/30">posts/campaigns</span>
                          </div>
                        </td>
                        <td className="p-5 text-right text-sm font-bold text-emerald-400 tabular-nums">{fmtMoney(paid)}</td>
                        <td className="p-5 text-right">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${statusStyle[mainStatus]}`}>
                            {mainStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Transaction List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
          <h2 className="text-xl font-bold text-white tracking-tight">Payment Transactions — {periodLabel}</h2>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 h-8 px-4 bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold uppercase tracking-widest rounded-lg hover:bg-red-500/20 transition-colors"
          >
            <Download className="w-3 h-3" /> Export
          </button>
        </div>
        <div className="premium-card overflow-hidden border-white/5">
          {filteredTransactions.length === 0 ? (
            <div className="p-12 text-center text-white/30">
              <Filter className="w-8 h-8 mx-auto mb-3 text-white/10" />
              <p className="text-sm font-medium">No transactions for {periodLabel}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-medium">
                <thead className="border-b border-white/5 bg-white/[0.02]">
                  <tr>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-white/20">Invoice</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-white/20">Company</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-white/20">Type</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-white/20">Date</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-white/20 text-right">Amount</th>
                    <th className="p-5 text-[10px] font-bold uppercase tracking-widest text-white/20 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredTransactions.map((t, i) => (
                    <tr key={i} className="group hover:bg-white/[0.02] transition-colors">
                      <td className="p-5 text-xs font-mono text-white/40">{t.id}</td>
                      <td className="p-5">
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold text-white group-hover:bg-red-500 transition-colors">
                            {t.company.charAt(0)}
                          </div>
                          <span className="text-sm font-bold text-white">{t.company}</span>
                        </div>
                      </td>
                      <td className="p-5 text-xs font-bold text-white/40 uppercase tracking-widest">{t.type}</td>
                      <td className="p-5 text-sm text-white/40">
                        {new Date(t.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </td>
                      <td className="p-5 text-right text-sm font-bold text-emerald-400 tabular-nums">
                        {t.status === "Failed" ? <span className="text-red-400">–</span> : fmtMoney(t.amount)}
                      </td>
                      <td className="p-5 text-right">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${statusStyle[t.status]}`}>
                          {t.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
