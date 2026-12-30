// Public Berlin listings checked Dec 30, 2026 against the sport AND the address.
// Private Classic is the former M plan. Venue membership alone doesn't cover a court.
// https://partnernewsroom.urbansportsclub.com/en/new-membershipnames/
export type ClassicOffer = {
  slug: string;
  visits: number; // Per venue, not the member's remaining balance.
  benefit: string;
  price?: string;
  steps: string;
  source?: [label: string, url: string];
  rebate?: { cents: number; type: "wallet" | "bank" };
  examples?: [label: string, shareCents: number][];
};

type Exception = { slug: string; reason: string; detail: string };

const birgit = {
  visits: 4, benefit: "€7 wallet credit", rebate: { cents: 700, type: "wallet" },
  steps: "Add every player to the Playtomic booking before the match. Show USC at reception and check in. Allow 72 hours for the credit.",
} as const;

const classic: Record<string, ClassicOffer | Exception> = {
  "berlin-wittenau": {
    slug: "sportcenter-wittenau", visits: 4, benefit: "Tennis check-in",
    price: "Guests pay their share of €28–34 per court/hour. USC doesn’t quote a member surcharge. Confirm before paying.",
    steps: "Reserve online or call the club and give your USC number. Check in on site. Racket rental is €4 extra.",
    source: ["Court rates", "https://sportcenter-wittenau.de/tennis/"],
  },
  "berlin-pdlx": {
    slug: "pdlx-padelsports", visits: 4, benefit: "€9 wallet credit", rebate: { cents: 900, type: "wallet" },
    price: "€6–11 each · 1 hour, 4 players. The full court is €24, €36 or €44.",
    examples: [["Weekdays 08–09", 600], ["Weekdays 09–16", 900], ["Weekdays after 16", 1100], ["Weekend / holiday 08–09", 900], ["Weekend / holiday after 09", 1100]],
    steps: "Pay in Playtomic. Check in with staff, then WhatsApp PDLX a screenshot of the check-in, your time and court number.",
    source: ["Court rates", "https://pdlx.de/preise.html"],
  },
  "berlin-pbc": {
    slug: "pbc-center-padel-pickleball", visits: 4, benefit: "Partial wallet credit",
    price: "Pay €9 off-peak or €11 peak per player for 1 hour of doubles (4 players). Singles: €10 or €14 each. Credit amount not published.",
    steps: "Before your first game, email PBC your name, Playtomic email, phone and USC number. Pay in Playtomic, then scan the USC code for credit toward a later booking. The pickleball code doesn’t apply.",
    source: ["Rates & peak times", "https://pbc-center.com/prices"],
  },
  "berlin-4padel": {
    slug: "we-are-padel-berlin", visits: 8, benefit: "€8.50 bank refund", rebate: { cents: 850, type: "bank" },
    price: "From €13.87 per player for 90 min. From €5.37 after the refund.",
    examples: [["90 min · starting price", 1387]],
    steps: "Match your 4PADEL and USC names. Use split payment and pay only your own share, not with the club wallet. Scan the code at reception after play.",
    source: ["Refund rules", "https://www.4padel.de/usc-hansefit-faq"],
  },
  "berlin-mitte-charlotte": {
    slug: "mitte-charlotte-boutique-padel-club", visits: 4, benefit: "€6 wallet credit", rebate: { cents: 600, type: "wallet" },
    steps: "Register once via the form in USC before booking. Pay through Playtomic and scan the USC code on arrival.",
  },
  "berlin-padel-factory": {
    slug: "padel-factory", visits: 4, benefit: "€10 wallet credit", rebate: { cents: 1000, type: "wallet" },
    steps: "Link your Playtomic account once before booking. Pay for the court and scan the USC code at the entrance. USC says to allow up to 10 days.",
    source: ["Link Playtomic", "https://www.padelfactory.berlin/fitnessabo"],
  },
  "berlin-padelbros": {
    slug: "padelbros", visits: 4, benefit: "€8 wallet credit", rebate: { cents: 800, type: "wallet" },
    price: "From €8 each for 1 hour: €32 doubles split four ways or €16 singles split two ways.",
    examples: [["1 hour · starting price", 800]],
    steps: "Register by email first with your name, email, phone, USC number and Classic (M) plan. Book via Playtomic and scan on arrival. Allow 3–4 days.",
    source: ["Court rates", "https://www.padel-bros.de/"],
  },
  "berlin-birgit": { ...birgit, slug: "kreuzberg-padel" },
  "berlin-padel-arena": { ...birgit, slug: "birgit-padel-grenzallee" },
  "berlin-ostkreuz": {
    slug: "padelberlin", visits: 4, benefit: "Court discount",
    price: "€0 extra for 1 hour with 4 eligible check-ins on weekends or holidays, 08–10. Winter: outdoor only. Summer: indoor or outdoor. Other times cost extra.",
    steps: "Arrange a deposit directly with the club or prepay in Playtomic. Scan and settle at reception. Playtomic refunds can exclude fees. Nonmembers pay their share. Equipment is extra.",
    source: ["Payment rules", "https://padelberlin.de/urban-sports-club/"],
  },
  "berlin-tennisfreunde": {
    slug: "tennisfreunde-berlin-mitte-ev", reason: "Premium or Max only",
    detail: "USC bookings aren’t open yet. Any prices shown here are regular guest rates.",
  },
  "berlin-tcw": {
    slug: "tenniscenter-weissensee", reason: "Training only",
    detail: "TC Sweet Spot offers classes here from November to April. Its USC listing excludes private court rentals.",
  },
  "berlin-kickerworld": {
    slug: "kickerworld-berlin", reason: "Padel unconfirmed",
    detail: "USC lists the venue, but the Classic activity shown is football. Ask before paying for padel.",
  },
  "berlin-padel-lankwitz": {
    slug: "padel-lankwitz-kurse", reason: "No local plan listed",
    detail: "USC lists no local plans here. Don’t assume a Playtomic booking qualifies.",
  },
};

export function classicInfo(id: string): ClassicOffer | Exception | undefined {
  return classic[id];
}

export function classicCourt(id: string): ClassicOffer | undefined {
  const info = classicInfo(id);
  return info && "visits" in info ? info : undefined;
}
