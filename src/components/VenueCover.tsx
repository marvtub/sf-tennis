import { useRef, useState } from "react";
import type { CourtLocation } from "@/types";
import { SPORTS, type Sport } from "@/lib/constants";
import { venuePhotoNote } from "@/lib/venue-photos";
import { VenueIcon } from "./VenueIcon";

// Public link previews supplied by the venues’ Playtomic booking pages, Dec 2026.
// Keep these in the lazy panel chunk, not the initial city directory.
const previews: Record<string, string> = {
  "berlin-padelhaus": "0220b0b5-c27a-4433-9c91-1798aaec5250/1796663408687",
  "berlin-ostkreuz": "6adc7add-0547-4f48-830e-153f9aa5948d/1705608603584",
  "berlin-padel-mitte": "528af083-c941-480e-9d80-b79c82e5bd3f/1752483187061",
  "berlin-beachmitte": "aa7e1831-a90d-4a4f-b6ae-f6d334179907/1696008784723",
  "berlin-fuechse": "d3edd4f5-1930-4d19-aba8-44d62f8f9da8/1714391014653",
  "berlin-padel-arena": "31bb4900-5ad3-424a-a7fe-ed49ed2bf8e8/1783268273365",
  "berlin-kickerworld": "16825678-053a-400d-b626-4c386d58706b/1748252003173",
  "berlin-birgit": "d4506944-7eb2-40bd-b9ea-9ad4a769db04/1772287101858",
  "berlin-padel-lankwitz": "f6f12032-198e-4657-ab45-8aeb0b8a24b5/1688117294054",
  "berlin-nixe": "934f491a-a565-44cc-96cb-c4d5352dca95/1782284319663",
  "berlin-mitte-charlotte": "8b818dae-aacb-4ea3-aa7b-0e77b1149c85/1757785211605",
  "berlin-padel-factory": "ab298454-60d0-499d-8491-692db482421a/1785661612457",
  "berlin-padelbros": "4a3497a5-f9bd-43eb-9aaa-a972a856b3d2/1766617521421",
  "berlin-padel-neukoelln": "632ca5b0-93bc-4718-a3e9-288bc2fe507d/1718360936648",
  "berlin-padel-tree": "3c2575f2-ae8c-4116-930b-842eea12b75c/1783327554735",
  "berlin-pdlx": "78b39d52-9275-4eeb-8466-1d66f7e1aa7b/1790676895332",
  "berlin-tio-tio": "041a4a3c-8895-465d-91d1-c22f75049770/1721824479087",
  "berlin-pbc": "9fea856e-7d1a-4cae-9831-79015318967b/1776110190645",
};

// A court illustration, never a stock photo passed off as the venue.
function CourtArt({ indoor }: { indoor: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 420 180" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id="roof" x2="0" y2="1"><stop stopColor="#fbf6e8"/><stop offset="1" stopColor="#8eb9b6"/></linearGradient>
        <linearGradient id="surface" x2="0" y2="1"><stop stopColor={indoor ? "#649faa" : "#d8875b"}/><stop offset="1" stopColor={indoor ? "#316192" : "#aa5030"}/></linearGradient>
        <pattern id="mesh" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 3V0H3" stroke="#0a2931" fill="none"/></pattern>
      </defs>
      <path fill="url(#roof)" d="M0 0h420v103H0z"/>
      {indoor ? <g stroke="#fffcee" fill="none">
        {[0, 14, 33, 59, 93].map((offset) => <path key={offset} d={`M${81-offset} 95 Q210 ${-18-offset*2} ${339+offset} 95`} strokeWidth={2+offset/25}/>) }
        <path d="M0 7L114 79M78 0l62 65M210 0v48M342 0l-62 65M420 7L306 79" opacity=".55"/>
        <path d="M38 31l23 13m26 15 13 7m282-35-23 13m-26 15-13 7" strokeWidth="5"/>
      </g> : <>
        <circle cx="300" cy="44" r="24" fill="#fff4bc"/>
        <path fill="#508779" d="M0 20Q27 8 40 56Q72 20 85 61Q136 15 148 76Q193 38 216 75Q260 41 282 68Q323 36 351 55Q396 4 420 20V100H0Z"/>
      </>}
      <path fill="#164c50" d="M0 60L98 79H322L420 60V104H0Z"/>
      <path fill="url(#surface)" d="M0 103L98 95H322L420 103V180H0Z"/>
      <path fill="none" stroke="#fffbe5" strokeWidth="1.7" d="M-30 180L139 99H281L450 180M30 180L153 99M390 180L267 99M139 109H281M87 143H333M210 109V143"/>
      <path fill="#0a2737" opacity=".22" d="M72 121h276l72 21v16L95 130Z"/>
      <path fill="url(#mesh)" d="M72 105Q210 111 348 105V123H72Z"/>
      <path stroke="#fffff4" strokeWidth="2.5" fill="none" d="M72 105Q210 111 348 105"/>
      <path stroke="#102e37" strokeWidth="4" d="M72 103v22M348 103v22"/>
      <ellipse cx="264" cy="148" rx="13" ry="2.4" fill="#0c2739" opacity=".5"/>
      <circle cx="257" cy="143" r="5.5" fill="#dafa65"/><path d="M252 142q7 2 6-4m4 6q-6-2-6 4" fill="none" stroke="white"/>
    </svg>
  );
}

const photoButton = "absolute bottom-3 right-4 inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-black/55 px-3 text-xs font-semibold text-white backdrop-blur-md hover:bg-black/70";

export function VenueCover({ location, sport }: { location: CourtLocation; sport: Sport }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [failed, setFailed] = useState<string[]>([]);
  const preview = previews[location.id];
  const urls = preview ? [`https://cdn.playtomic.io/tenants/${preview}/width=1300`]
    : [location.imageUrl, ...(location.galleryUrls ?? [])];
  const photos = [...new Set(urls)].filter((url): url is string => !!url && !failed.includes(url));
  const setting = location.booking?.setting;
  const label = setting ? `${setting} ${sport}` : SPORTS[sport].label;
  const current = (index ?? 0) % (photos.length || 1);
  const coverNote = venuePhotoNote(photos[0]);
  const currentNote = venuePhotoNote(photos[current]);
  const buttonLabel = preview ? "Preview" : "Photo";
  const step = (direction: number) => setIndex((current + direction + photos.length) % photos.length);
  function skip(url: string) {
    setFailed((prev) => [...prev, url]);
  }
  return (
    <figure className="relative bg-[#f2f6f4]">
      <div className="relative h-[clamp(112px,16dvh,136px)] overflow-hidden bg-teal-900 md:h-[clamp(128px,19dvh,174px)]">
        <CourtArt indoor={setting === "Indoor"} />
        {photos.length > 0 && <img src={photos[0]} alt="" decoding="async" referrerPolicy="no-referrer"
          onError={() => skip(photos[0])} className="absolute inset-0 size-full object-cover" />}
        <div className="absolute inset-0 flex items-end bg-linear-to-t from-black/60 via-transparent to-transparent px-5 pb-4 text-[13px] font-semibold text-white">{label}</div>
        {photos.length > 0 ? (
          <button className={photoButton} aria-label={`View photos of ${location.name}`} onClick={() => { setIndex(0); dialog.current?.showModal(); }}>
            <VenueIcon name="camera" size={16} />{photos.length > 1 ? `1 / ${photos.length}` : buttonLabel}
          </button>
        ) : location.id === "berlin-tennisfreunde" && (
          <a href="https://tennisfreunde.berlin/#h-galerie" target="_blank" rel="noopener noreferrer" className={photoButton}>
            <VenueIcon name="camera" size={16} />Club photos ↗
          </a>
        )}
      </div>
      {photos.length > 0 && (
        <dialog ref={dialog} onClose={() => setIndex(null)} aria-label={`${location.name} photos`} className="m-auto w-[min(92vw,960px)] rounded-2xl bg-[#102e2a] text-white backdrop:bg-black/65"
          onKeyDown={(e) => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); }}>
          <button aria-label="Close photo" className="absolute top-3 right-3 rounded-full bg-black/65 p-3" onClick={() => dialog.current?.close()}><VenueIcon name="close" /></button>
          {index !== null && <>
            <img key={photos[current]} src={photos[current]} alt={location.name} referrerPolicy="no-referrer" className="max-h-[min(72dvh,calc(100dvh-160px))] w-full object-contain" onError={() => skip(photos[current])} />
            <div aria-live="polite" className="text-center">
              {currentNote && <>
                <p className="px-5 pt-4 text-sm text-balance">{currentNote}</p>
                <p className="mt-1 text-xs text-teal-100">Reviewed Dec 2026 · Not a live view</p>
              </>}
            </div>
          </>}
          <div className="flex min-h-14 items-center justify-center gap-3 text-sm">
            {photos.length > 1 && <button className="p-3" aria-label="Previous photo" onClick={() => step(-1)}><VenueIcon name="left" /></button>}
            {location.booking?.provider ?? "rec.us"} · {current + 1} of {photos.length}
            {photos.length > 1 && <button className="p-3" aria-label="Next photo" onClick={() => step(1)}><VenueIcon name="right" /></button>}
          </div>
        </dialog>
      )}
      {coverNote && <figcaption className="flex items-start gap-2 px-5 py-2.5 text-[13px] leading-snug text-[#35564f] md:px-[23px]">
        <span className="mt-0.5 shrink-0"><VenueIcon name="camera" size={15} /></span>
        <span><strong>{preview ? "In the preview" : "In the photo"}:</strong> {coverNote}</span>
      </figcaption>}
    </figure>
  );
}
