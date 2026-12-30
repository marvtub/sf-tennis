import { useState } from "react";
import { classicInfo, type ClassicOffer } from "@/lib/usc";

function euros(cents: number) {
  return `€${(cents / 100).toFixed(2)}`;
}

function ShareCalculator({ offer }: { offer: ClassicOffer }) {
  const [share, setShare] = useState("");
  const { examples, rebate } = offer;
  if (!rebate) return null;
  const cents = /^\d{1,4}([.,]\d{1,2})?$/.test(share) ? Math.round(Number(share.replace(",", ".")) * 100) : 0;
  const wallet = rebate.type === "wallet";
  return (
    <details className="mt-2 border-t border-blue-900/10 pt-2">
      <summary className="cursor-pointer font-semibold text-blue-900">Calculate my share</summary>
      <p className="mt-2 text-xs">Use your portion of the booking, not the full court price. Excludes equipment and fees.</p>
      {examples && <div className="mt-2 flex flex-wrap gap-1">
        {examples.map(([label, amount]) => (
          <button key={label} className="rounded-lg border border-blue-900/15 bg-white px-2 py-1.5 text-xs hover:border-blue-600"
            onClick={() => setShare((amount / 100).toFixed(2))}>{label} · {euros(amount)}</button>
        ))}
      </div>}
      <label className="my-2 flex items-center justify-between gap-2 font-semibold">
        You pay now (€)
        <input inputMode="decimal" value={share} onChange={(e) => setShare(e.target.value.trim())} placeholder="0.00"
          className="w-24 rounded-lg border border-blue-900/20 bg-white px-2 py-1.5 text-right text-base tabular-nums" />
      </label>
      <output className="block text-xs leading-5" aria-live="polite">
        {!share ? "Enter the price shown by the booking site." : !cents ? "Enter a positive price, e.g. 12.50."
          : cents < rebate.cents ? "Your share is below the listed benefit. Ask the venue how much applies."
          : wallet ? `Effective cost: ${euros(cents - rebate.cents)} if you use all ${euros(rebate.cents)} on a future booking. You still pay ${euros(cents)} now.`
          : `After the ${euros(rebate.cents)} bank refund: ${euros(cents - rebate.cents)}.`}
      </output>
    </details>
  );
}

export function ClassicDetails({ id }: { id: string }) {
  const info = classicInfo(id);
  if (!info) return <p className="mb-4 text-xs text-[#536b64]">USC Classic · No verified court offer</p>;
  const source = <a className="font-semibold text-blue-900 underline underline-offset-2" href={`https://urbansportsclub.com/en/venues/${info.slug}`} target="_blank" rel="noopener noreferrer">USC listing ↗</a>;
  if ("reason" in info) return (
    <details className="mb-4 rounded-xl bg-slate-50 px-3 py-2.5 text-xs leading-5 text-slate-700">
      <summary className="cursor-pointer font-semibold">USC · {info.reason}</summary>
      <p className="mt-1">{info.detail} {source}</p>
    </details>
  );
  return (
    <section aria-label="Urban Sports Club Classic" className="mb-4 rounded-2xl bg-[#eff5ff] p-3.5 text-[13px] leading-[1.45] text-[#243d61]">
      <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-semibold text-blue-900">
        <h3>Urban Sports Club · Classic</h3><span>{info.visits} visits/month</span>
      </div>
      <p className="mt-2 text-base font-bold tracking-tight text-[#122e52]">{info.benefit}</p>
      {info.price && <p className="mt-0.5">{info.price}</p>}
      {info.rebate?.type === "wallet" && <p className="mt-1 text-xs">Pay your share now. Credit is for a future booking here, not cash.</p>}
      {info.rebate && <ShareCalculator offer={info} />}
      <details className="mt-2 border-t border-blue-900/10 pt-2">
        <summary className="cursor-pointer font-semibold text-blue-900">How to claim it <span className="font-normal">· Read before booking</span></summary>
        <p className="mt-2">{info.steps}</p>
        <p className="mt-2 text-xs">Classic allows one check-in per day across USC. Check your remaining visits in the app. Court bookings only; coaching isn’t verified.</p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">{source}
          {info.source && <a className="font-semibold text-blue-900 underline underline-offset-2" href={info.source[1]} target="_blank" rel="noopener noreferrer">{info.source[0]} ↗</a>}
        </div>
        <p className="mt-2 text-[11px] text-slate-600">Checked Dec 30, 2026 · Confirm before booking.</p>
      </details>
    </section>
  );
}
