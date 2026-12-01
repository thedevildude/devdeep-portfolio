const STACK = [
  "NestJS",
  "PostgreSQL + PostGIS",
  "React",
  "TypeScript",
  "React Native (Expo)",
  "MapLibre",
] as const;

const DESCRIPTION =
  "Led the team building SIMS for the Sugar Insurance Fund Board of Mauritius, replacing a 1990s Uniface system of about 500,000 lines. Planters, sugar estates and millers register plots and file returns online, inspectors record field visits on rugged tablets that work offline, and staff run the GIS land record, claims and maker-checker approvals from the back office.";

/** Same layout as PEOS: headline on top; below, a third for copy and two thirds for the visual. Client work, so the visual is a confidential panel. */
const SIFBCard = () => (
  <div className="flex flex-1 flex-col px-5 pt-20 pb-6 sm:px-12 sm:pt-24 lg:px-16">
    <h3 className="text-left text-base font-semibold uppercase sm:text-3xl lg:text-4xl">
      National crop insurance platform
    </h3>

    <div className="mt-6 grid flex-1 items-stretch gap-8 lg:grid-cols-3">
      <div className="flex flex-col gap-6">
        <p className="font-slab text-xs sm:text-base">{DESCRIPTION}</p>
        <ul className="flex flex-wrap gap-2">
          {STACK.map((tech) => (
            <li
              key={tech}
              className="rounded-full bg-current/10 px-2 py-0.5 text-[10px] sm:text-xs"
            >
              {tech}
            </li>
          ))}
        </ul>
      </div>

      <div
        className="relative flex aspect-video flex-col items-center justify-center gap-3 overflow-hidden text-center ring-1 ring-current/15 lg:col-span-2 lg:aspect-auto lg:min-h-52"
        style={{
          backgroundImage:
            "repeating-linear-gradient(135deg, rgb(255 255 255 / 0.04) 0 12px, transparent 12px 24px)",
        }}
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-8 w-8 opacity-70 sm:h-10 sm:w-10"
        >
          <rect x="4" y="10.5" width="16" height="10" rx="2" />
          <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />
        </svg>
        <p className="text-sm font-semibold tracking-[0.3em] uppercase sm:text-lg">
          Confidential
        </p>
        <p className="max-w-xs px-4 font-slab text-[10px] opacity-70 sm:text-xs">
          Government client work. Screens are not shown publicly.
        </p>
      </div>
    </div>
  </div>
);

export default SIFBCard;
