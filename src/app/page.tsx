"use client";

import { useState } from "react";
import { MODELS, optimizeCost, type Inputs } from "@/lib/cost-engine";

const usd = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });

export default function Home() {
  const [form, setForm] = useState<Inputs>({
    requests_per_month: 100000,
    input_tokens_per_request: 1500,
    output_tokens_per_request: 400,
    current_model: "gpt-4o",
    quality_requirement: "must_stay_frontier",
    shared_prefix_share: 0.5,
    batchable_share: 0.2,
  });
  const [description, setDescription] = useState("");
  const [note, setNote] = useState("");

  const result = optimizeCost(form);
  const num = (k: keyof Inputs) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: Number(e.target.value) });

  async function parse() {
    const res = await fetch("/api/parse-description", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description }),
    });
    const json = await res.json();
    if (json.success && json.data) {
      const clamp = (n: number) => Math.min(1, Math.max(0, Number(n) || 0));
      setForm((f) => ({
        ...f,
        ...json.data,
        shared_prefix_share: clamp(json.data.shared_prefix_share),
        batchable_share: clamp(json.data.batchable_share),
      }));
    }
    setNote(json.notes?.[0] ?? json.error ?? "");
  }

  const field =
    "w-full rounded border border-gray-600 bg-gray-900 p-2 text-white placeholder-gray-500";
  const label = "block text-sm font-medium mb-1";

  return (
    <main className="mx-auto max-w-4xl p-6 space-y-8">
      <header>
        <h1 className="text-3xl font-bold">LLM Cost Optimizer</h1>
        <p className="text-gray-500">
          Estimate your monthly LLM spend and see how much model choice, caching
          and batching can save.
        </p>
      </header>

      <section className="space-y-2">
        <label className={label}>Describe your workload (optional)</label>
        <textarea
          className={field}
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. A support chatbot handling 100k chats a month"
        />
        <button
          onClick={parse}
          className="rounded bg-black px-4 py-2 text-white"
        >
          Parse description
        </button>
        {note && <p className="text-sm text-amber-600">{note}</p>}
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label}>Requests per month</label>
          <input
            className={field}
            type="number"
            value={form.requests_per_month}
            onChange={num("requests_per_month")}
          />
        </div>
        <div>
          <label className={label}>Current model</label>
          <select
            className={field}
            value={form.current_model}
            onChange={(e) =>
              setForm({ ...form, current_model: e.target.value })
            }
          >
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label}>Input tokens per request</label>
          <input
            className={field}
            type="number"
            value={form.input_tokens_per_request}
            onChange={num("input_tokens_per_request")}
          />
        </div>
        <div>
          <label className={label}>Output tokens per request</label>
          <input
            className={field}
            type="number"
            value={form.output_tokens_per_request}
            onChange={num("output_tokens_per_request")}
          />
        </div>
        <div>
          <label className={label}>Shared prompt prefix (0 to 1)</label>
          <input
            className={field}
            type="number"
            step="0.1"
            min="0"
            max="1"
            value={form.shared_prefix_share}
            onChange={num("shared_prefix_share")}
          />
        </div>
        <div>
          <label className={label}>Batchable share (0 to 1)</label>
          <input
            className={field}
            type="number"
            step="0.1"
            min="0"
            max="1"
            value={form.batchable_share}
            onChange={num("batchable_share")}
          />
        </div>
        <div className="sm:col-span-2">
          <label className={label}>Quality requirement</label>
          <select
            className={field}
            value={form.quality_requirement}
            onChange={(e) =>
              setForm({
                ...form,
                quality_requirement: e.target
                  .value as Inputs["quality_requirement"],
              })
            }
          >
            <option value="must_stay_frontier">
              Must stay on a frontier model
            </option>
            <option value="small_ok">Smaller models are fine</option>
          </select>
        </div>
      </section>

      <section className="rounded-lg border border-gray-300 p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-3 text-center">
          <div>
            <p className="text-sm text-gray-500">Current cost</p>
            <p className="text-2xl font-bold">
              {usd(result.current_monthly_cost)}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Optimised cost</p>
            <p className="text-2xl font-bold text-green-600">
              {usd(result.optimised_monthly_cost)}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Annual savings</p>
            <p className="text-2xl font-bold text-green-600">
              {usd(result.annual_savings)}
            </p>
          </div>
        </div>
        <p>
          <b>Recommended:</b> {result.recommended_model} (
          {result.recommended_provider}). {result.reason}
        </p>
        <ul className="text-sm text-gray-600">
          <li>Model change: {usd(result.downgrade_savings)} / month</li>
          <li>Prompt caching: {usd(result.caching_savings)} / month</li>
          <li>Batching: {usd(result.batch_savings)} / month</li>
        </ul>
      </section>
    </main>
  );
}
