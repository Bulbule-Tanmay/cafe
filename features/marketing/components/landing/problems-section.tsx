import { FileWarning, MessageCircleOff, Split, TrendingDown } from "lucide-react";

const PROBLEMS = [
  {
    num: "01",
    title: "The same order gets entered twice.",
    text: "Waiters scribble KOTs by hand, repeat them at the counter, and re-type GST bills at closing. Small manual steps steal hours from your guests.",
    wash: true,
    icon: FileWarning,
  },
  {
    num: "02",
    title: "WhatsApp promos cost thousands—and risk bans.",
    text: "Meta charges ₹0.75–₹0.90 per marketing conversation and freezes numbers if diners flag broadcasts. Reaching your own regulars shouldn’t feel like walking on eggshells.",
    wash: false,
    icon: MessageCircleOff,
  },
  {
    num: "03",
    title: "Your menu, kitchen, and GST live in silos.",
    text: "A static PDF menu, paper tickets, a fixed UPI standee, and a separate billing sheet never agree during Sunday rush hour.",
    wash: false,
    icon: Split,
  },
  {
    num: "04",
    title: "Busy days don’t always mean profitable days.",
    text: "Between aggregator commissions (15–25%), fragmented software bills, and quiet Tuesday afternoons, too much revenue leaks before it hits your bank.",
    wash: true,
    icon: TrendingDown,
  },
];

export function ProblemsSection() {
  return (
    <section
      id="problems"
      aria-labelledby="problems-title"
      className="py-20 sm:py-28 border-b border-rule"
    >
      <div className="mp-container grid lg:grid-cols-12 gap-12 lg:gap-14 items-start">
        {/* Sticky intro + arched wash stage with stressed barista mascot */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div className="space-y-4">
            <p className="mp-eyebrow">The daily grind</p>
            <h2
              id="problems-title"
              className="mp-display text-[clamp(2rem,4.6vw,3.75rem)] leading-[0.94] text-balance"
            >
              Running a café is hard enough. Managing it <em>shouldn’t be.</em>
            </h2>
            <p className="text-[15px] sm:text-[17px] leading-[1.55] text-ink-soft max-w-md">
              Independent Indian cafés lose time and margin every day to paper tickets, per-message marketing fees, and disconnected tools.
            </p>
          </div>

          <div
            className="relative mx-auto lg:mx-0 w-full max-w-[380px] aspect-[612/690] flex items-end justify-center"
            role="img"
            aria-label="Barista mascot stressed at a desk buried in paper bills and tickets"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-[9%] top-[12%] bottom-0 rounded-t-[999px] rounded-b-[28px] bg-wash border border-[#2b9a0024]"
            />
            <video
              src="/mascot/stressed.mp4"
              poster="/mascot/stressed.webp"
              width={918}
              height={1034}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              disablePictureInPicture
              aria-hidden="true"
              className="relative w-full h-auto aspect-[612/690] block mix-blend-multiply"
            />
          </div>
        </div>

        {/* Staggered 2×2 problem cards */}
        <ol className="lg:col-span-7 grid sm:grid-cols-2 gap-5 lg:gap-6 lg:pt-8 lg:pb-16">
          {PROBLEMS.map((p, idx) => {
            const Icon = p.icon;
            const stagger = idx % 2 === 1 ? "lg:translate-y-16" : "";
            return (
              <li
                key={p.num}
                className={`mp-problem-card ${p.wash ? "mp-problem-card--wash" : ""} ${stagger} p-7 sm:p-8 flex flex-col gap-6`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="mp-num-grad text-[3.5rem] sm:text-[4.75rem]" aria-hidden="true">
                    {p.num}
                  </span>
                  <span
                    className={`w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 ${
                      p.wash ? "bg-white text-brand-deep" : "bg-wash text-brand-deep"
                    }`}
                    aria-hidden="true"
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                </div>
                <div className="space-y-2.5">
                  <h3 className="mp-display text-[1.4rem] sm:text-[1.65rem] leading-[1.06] tracking-[-0.025em]">
                    {p.title}
                  </h3>
                  <p className="text-[14.5px] leading-[1.58] text-ink-soft">{p.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
