"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import data from "@/data/lvpei-worklog.json";

const stages = [
  { name: "Research & foundations", status: "Reviewed", detail: "Innovation portfolio, CNN fundamentals, eye anatomy, and computer vision.", date: "17–25 Sep" },
  { name: "Prototype & model review", status: "Reviewed", detail: "RetFound backbone, preprocessing, class outputs, and evaluation workflow.", date: "29 Sep–3 Oct" },
  { name: "Checkpoint investigation", status: "In progress", detail: "Investigate incorrect predictions and compare checkpoint quality. Training cycles take approximately 3–4 hours.", date: "5–8 Oct" },
  { name: "Device-specific dataset", status: "Next", detail: "Collect LVPEI fundus images from the specified source and verify quality and labels.", date: "Goals set 9 Oct" },
  { name: "Validation & tuning", status: "Planned", detail: "Establish a baseline, inspect errors, tune weights, and compare checkpoints on consistent validation data.", date: "15–24 Oct plan" },
  { name: "Integrated prototype & review", status: "Planned", detail: "Connect input, preprocessing, inference, and display. Summarize results and remaining gaps.", date: "26–27 Oct plan" },
];

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dateKey = (year: number, month: number, day: number) => `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
const entries = data.entries.map((entry) => {
  const [day, month, year] = entry.date.split(" ");
  return { ...entry, key: dateKey(Number(year), months.indexOf(month), Number(day)) };
});
const readableDate = (key: string) => new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeZone: "UTC" }).format(new Date(key + "T00:00:00Z"));
const snapshotDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(data.readAt + "T00:00:00Z"));
const focusStyle = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#bc3b0d]";
const cardStyle = "rounded-xl border border-[#deded8] bg-white";

function EntryDetails({ entry }: { entry: (typeof entries)[number] }) {
  const resources = entry.evidence.match(/https?:\/\/[^\s)]+/g) ?? [];
  return <div className="space-y-4">
    <div><p className="mb-1 text-sm font-medium text-[#65655f]">{entry.planned ? "Planned activity" : "Work activity"}</p><p className="text-base leading-relaxed">{entry.activity.replace(/^Planned:\s*/, "")}</p></div>
    <div><p className="mb-1 text-sm font-medium text-[#65655f]">{entry.planned ? "Expected output" : "Learning / output"}</p><p className="text-base leading-relaxed text-[#44443f]">{entry.output}</p></div>
    {entry.evidence && entry.evidence !== "N/A" && <details className="border-t border-[#e5e5df] pt-3"><summary className={`cursor-pointer text-sm font-medium ${focusStyle}`}>Evidence & resources</summary><p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-[#65655f]">{entry.evidence}</p>{resources.length > 0 && <ul className="mt-3 space-y-2">{Array.from(new Set(resources)).map((url, index) => <li key={url}><a href={url} target="_blank" rel="noreferrer" className={`break-words text-sm text-[#a6320a] underline underline-offset-4 ${focusStyle}`}>Open resource {index + 1} · {new URL(url).hostname}</a></li>)}</ul>}</details>}
  </div>;
}

export default function LvpeiDashboard() {
  const [view, setView] = useState<"log" | "progress">("log");
  const [month, setMonth] = useState(() => { const now = new Date(); return { year: now.getFullYear(), index: now.getMonth() }; });
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const today = new Date();
  const todayKey = dateKey(today.getFullYear(), today.getMonth(), today.getDate());
  const monthPrefix = dateKey(month.year, month.index, 1).slice(0, 7);
  const monthEntries = entries.filter((entry) => entry.key.startsWith(monthPrefix));
  const monthLabel = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(month.year, month.index, 1)));
  const firstOffset = (new Date(Date.UTC(month.year, month.index, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(month.year, month.index + 1, 0)).getUTCDate();
  const recorded = monthEntries.filter((entry) => !entry.planned);
  const planned = monthEntries.filter((entry) => entry.planned);
  const visible = monthEntries.filter((entry) => (filter === "all" || (filter === "planned" ? entry.planned : !entry.planned)) && (entry.activity + entry.output).toLowerCase().includes(search.toLowerCase()));
  const selectedEntry = entries.find((entry) => entry.key === selected);
  const reviewed = stages.filter((stage) => stage.status === "Reviewed").length;
  const reviewPercent = Math.round(reviewed / stages.length * 100);

  const changeMonth = (delta: number) => {
    const next = new Date(Date.UTC(month.year, month.index + delta, 1));
    setMonth({ year: next.getUTCFullYear(), index: next.getUTCMonth() });
    setSelected(null);
  };

  return (
    <main className="min-h-screen bg-[#f4f4f0] text-[#262622] selection:bg-[#ffe3d4]">
      <header className="border-b border-[#deded8] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 md:px-10">
          <Link href="/" className={`font-[family-name:var(--font-cabinet)] text-xl font-bold ${focusStyle}`}>YEA<span className="text-[#ff4d00]">.</span></Link>
          <span className="text-sm text-[#65655f]">LVPEI internship</span>
          <Link href="/who-am-i" className={`text-sm text-[#55554f] hover:text-[#a6320a] ${focusStyle}`}>My journey</Link>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 pb-16 pt-8 md:px-10">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div><h1 className="font-[family-name:var(--font-cabinet)] text-3xl font-semibold tracking-tight md:text-4xl">Work & project overview</h1><p className="mt-2 text-base text-[#65655f]">Fundus-image classification · Internship started 17 Sep 2026</p></div>
          <a href={data.source} target="_blank" rel="noreferrer" className={`inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#d5d5cf] bg-white px-4 text-sm hover:bg-[#f8f8f5] ${focusStyle}`}>Open Google Sheet <ExternalLink size={14} /></a>
        </div>
        <p className="mt-5 rounded-lg border border-[#deded8] bg-[#edede7] px-4 py-3 text-sm leading-relaxed text-[#55554f]">Data snapshot: {snapshotDate}. Plans are shown as plans, even when their date has passed. Updates in Google Sheets are not automatically reflected in these visualizations.</p>

        <div className="mt-6 flex gap-1 border-b border-[#deded8]" role="tablist" aria-label="LVPEI views">
          {([{ id: "log", label: "Work Log" }, { id: "progress", label: "Project Progress" }] as const).map((tab) => <button key={tab.id} id={tab.id + "-tab"} role="tab" aria-selected={view === tab.id} aria-controls={tab.id + "-panel"} tabIndex={view === tab.id ? 0 : -1} onClick={() => setView(tab.id)} onKeyDown={(event) => { if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) { event.preventDefault(); const next = event.key === "Home" ? "log" : event.key === "End" ? "progress" : view === "log" ? "progress" : "log"; setView(next); document.getElementById(next + "-tab")?.focus(); } }} className={`min-h-12 border-b-2 px-4 text-base transition-colors ${focusStyle} ${view === tab.id ? "border-[#c34216] font-medium text-[#a6320a]" : "border-transparent text-[#65655f] hover:text-black"}`}>{tab.label}</button>)}
        </div>
        {view === "log" ? <section id="log-panel" role="tabpanel" aria-labelledby="log-tab" className="mt-6">
          <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
            <section aria-label="Work calendar" className={`${cardStyle} p-4 sm:p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-medium" aria-live="polite">{monthLabel}</h2>
                <div className="flex items-center gap-1"><button onClick={() => changeMonth(-1)} aria-label="Previous month" className={`grid h-11 w-11 place-items-center rounded-lg hover:bg-[#f0f0ea] ${focusStyle}`}><ChevronLeft size={18} /></button><button onClick={() => { setMonth({ year: today.getFullYear(), index: today.getMonth() }); setSelected(null); }} className={`min-h-11 rounded-lg px-3 text-sm hover:bg-[#f0f0ea] ${focusStyle}`}>This month</button><button onClick={() => changeMonth(1)} aria-label="Next month" className={`grid h-11 w-11 place-items-center rounded-lg hover:bg-[#f0f0ea] ${focusStyle}`}><ChevronRight size={18} /></button></div>
              </div>
              <p className="mt-2 text-sm text-[#65655f]">Select a date to read the activity and learning.</p>
              <div className="mt-5 grid grid-cols-7 gap-1 text-center">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <span key={day} className="py-2 text-xs text-[#65655f]">{day}</span>)}
                {Array.from({ length: firstOffset }, (_, index) => <span aria-hidden key={"empty-" + index} />)}
                {Array.from({ length: daysInMonth }, (_, index) => {
                  const key = dateKey(month.year, month.index, index + 1);
                  const entry = monthEntries.find((item) => item.key === key);
                  return <button key={key} aria-label={readableDate(key) + (entry ? entry.planned ? ", planned activity" : ", recorded activity" : ", no entry")} aria-pressed={selected === key} aria-current={key === todayKey ? "date" : undefined} onClick={() => setSelected(key)} className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg border text-sm sm:min-h-14 ${focusStyle} ${selected === key ? "border-[#a6320a] bg-[#fff0e8] text-[#8d2d0b]" : key === todayKey ? "border-[#95958c]" : "border-transparent"} ${entry && selected !== key ? entry.planned ? "bg-[#f0f0ea]" : "bg-[#fff4ed]" : ""} hover:border-[#bdbdb3]`}><span>{index + 1}</span><span className={`h-1.5 w-1.5 rounded-full ${entry ? entry.planned ? "border border-[#77776f]" : "bg-[#c34216]" : "bg-transparent"}`} /></button>;
                })}
              </div>
              <div className="mt-5 flex flex-wrap gap-4 border-t border-[#e5e5df] pt-4 text-sm text-[#65655f]"><span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#c34216]" />Recorded · {recorded.length}</span><span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full border border-[#77776f]" />Planned · {planned.length}</span></div>
              {monthEntries.length === 0 && <p className="mt-3 text-sm text-[#65655f]">No entries for this month in the saved snapshot.</p>}
            </section>
            <section className={`${cardStyle} p-5 sm:p-6`} aria-label="Selected day" aria-live="polite">
              {selected ? <><div className="mb-5 border-b border-[#e5e5df] pb-4"><h2 className="text-lg font-medium">{readableDate(selected)}</h2>{selectedEntry && <p className="mt-2 text-sm text-[#65655f]">{selectedEntry.planned ? "Planned · not confirmed completed" : "Recorded work"}</p>}</div>{selectedEntry ? <EntryDetails entry={selectedEntry} /> : <p className="text-base leading-relaxed text-[#65655f]">No work-log entry is available for this date. This does not indicate an absence or a day off.</p>}</> : <><h2 className="text-lg font-medium">Daily details</h2><p className="mt-3 text-base leading-relaxed text-[#65655f]">Choose a day on the calendar to see the work activity, learning, and evidence in one place.</p><p className="mt-6 border-t border-[#e5e5df] pt-4 text-sm leading-relaxed text-[#65655f]">The latest recorded entry is 9 October. Use the arrows to review September or continue to later months.</p></>}
            </section>
          </div>
          <section className={`${cardStyle} mt-6 p-5 sm:p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-medium">Entries in {monthLabel}</h2><label className="text-sm text-[#65655f]">Status <select value={filter} onChange={(event) => setFilter(event.target.value)} className={`ml-2 min-h-11 rounded-lg border border-[#d5d5cf] bg-white px-3 ${focusStyle}`}><option value="all">All entries</option><option value="recorded">Recorded</option><option value="planned">Planned</option></select></label></div>
            <label className="mt-4 block"><span className="sr-only">Search this month’s activities and learning</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search activities or learning" className={`min-h-11 w-full rounded-lg border border-[#d5d5cf] px-3 text-base ${focusStyle}`} /></label>
            <p className="mt-3 text-sm text-[#65655f]" aria-live="polite">{visible.length} {visible.length === 1 ? "entry" : "entries"}</p>
            <div className="mt-3 divide-y divide-[#e5e5df]">{visible.map((entry) => <details key={entry.key} className="py-4"><summary className={`cursor-pointer text-base leading-relaxed ${focusStyle}`}><span className="mr-3 text-sm font-medium text-[#65655f]">{entry.date}</span><span>{entry.activity.replace(/^Planned:\s*/, "")}</span><span className="ml-3 text-xs text-[#65655f]">({entry.planned ? "Planned" : "Recorded"})</span></summary><div className="mt-4 rounded-lg bg-[#f8f8f5] p-4"><EntryDetails entry={entry} /></div></details>)}</div>
            {visible.length === 0 && <p className="py-6 text-base text-[#65655f]">No entries match this month and filter. Try another month or clear your search.</p>}
          </section>
          <details className={`${cardStyle} mt-6 p-5`}><summary className={`cursor-pointer text-base font-medium ${focusStyle}`}>View the current Google Sheet</summary><p className="mt-3 text-sm text-[#65655f]">Google sign-in may be required. If the embedded view does not load, use “Open Google Sheet” above.</p><iframe title="LVPEI daily work log — Google Sheets" src="https://docs.google.com/spreadsheets/d/1LToYHydDGaiyPl7NaqolQPgu1UIQ1Gvit27ZcpMD80Q/preview?gid=0" className="mt-4 h-[550px] w-full rounded-lg border border-[#deded8]" loading="lazy" /></details>
        </section> : <section id="progress-panel" role="tabpanel" aria-labelledby="progress-tab" className="mt-6 space-y-6">
          <section className={`${cardStyle} p-5 sm:p-6`}>
            <h2 className="text-xl font-medium">Fundus-image classification</h2><p className="mt-2 text-base leading-relaxed text-[#65655f]">Current focus: investigate prediction errors and prepare device-specific validation.</p>
            <div className="mt-6"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 className="text-base font-medium">Roadmap review progress</h3><span className="text-sm text-[#55554f]">{reviewed} of {stages.length} stages reviewed · {reviewPercent}%</span></div><div role="progressbar" aria-label="Roadmap stages reviewed" aria-valuemin={0} aria-valuemax={stages.length} aria-valuenow={reviewed} aria-valuetext={`${reviewed} of ${stages.length} stages reviewed`} className="h-2.5 overflow-hidden rounded-full bg-[#e8e8e1]"><div className="h-full rounded-full bg-[#c34216]" style={{ width: reviewPercent + "%" }} /></div><p className="mt-3 text-sm leading-relaxed text-[#65655f]">This bar measures reviewed roadmap stages, not implementation completion or model accuracy. Overall project completion has not been recorded.</p></div>
          </section>
          <div className="grid gap-4 md:grid-cols-3">
            {[["Next action", "Collect LVPEI images", "Confirm image quality and available labels from the specified source."], ["Performance target", "95% normal-image hit rate", "Target only. No verified device-specific result is recorded."], ["Evaluation concern", "Label mapping & errors", "Verify labels and use a held-out test set before reporting performance."]].map(([label, value, detail]) => <section key={label} className={`${cardStyle} p-5`}><p className="text-sm text-[#65655f]">{label}</p><h3 className="mt-2 text-lg font-medium">{value}</h3><p className="mt-3 text-sm leading-relaxed text-[#65655f]">{detail}</p></section>)}
          </div>
          <section className={`${cardStyle} p-5 sm:p-6`}><h3 className="text-lg font-medium">Project stages</h3><ol className="mt-4 divide-y divide-[#e5e5df]">{stages.map((stage, index) => <li key={stage.name} className="grid gap-3 py-5 sm:grid-cols-[28px_1fr_auto]"><span className="text-sm text-[#77776f]">{index + 1}</span><div><h4 className="text-base font-medium">{stage.name}</h4><p className="mt-2 text-base leading-relaxed text-[#65655f]">{stage.detail}</p><p className="mt-2 text-sm text-[#77776f]">{stage.date}</p></div><span className={`h-fit w-fit rounded-full px-3 py-1 text-sm ${stage.status === "In progress" ? "bg-[#fff0e8] text-[#98330e]" : "bg-[#f0f0ea] text-[#55554f]"}`}>{stage.status}</span></li>)}</ol></section>
          <details className={`${cardStyle} p-5`}><summary className={`cursor-pointer text-base font-medium ${focusStyle}`}>Technical context & limitations</summary><p className="mt-4 text-base leading-relaxed text-[#65655f]">The documented development dataset contains 997 usable images across 39 classes. Reported training cycles take 3–4 hours. These figures describe the prototype, not verified device-specific performance. The permutation-adjusted accuracy mentioned in the log is diagnostic only.</p></details>
        </section>}
      </div>
    </main>
  );
}
