import Link from "next/link";
import Image from "next/image";

const STACK = [
  "AWS Lambda",
  "DynamoDB",
  "Step Functions",
  "Playwright",
  "MCP",
  "TypeScript",
] as const;

const DESCRIPTION =
  "Takes a web app from feedback to a verified fix. A five-role AI jury checks every Playwright finding against its evidence, then Verity opens the fix as a pull request and retests it, with a person approving each step.";

/** Same layout as Boomshare: headline on top; below, a third for copy and two thirds for the visual. */
const VerityCard = () => (
  <div className="flex flex-1 flex-col px-5 pt-20 pb-6 sm:px-12 sm:pt-24 lg:px-16">
    <h3 className="text-left text-base font-semibold uppercase sm:text-3xl lg:text-4xl">
      Evidence-first AI engineering
    </h3>

    <div className="mt-6 grid flex-1 items-stretch gap-8 lg:grid-cols-3">
      <div className="flex flex-col justify-between gap-6">
        <div>
          <p className="font-slab text-xs sm:text-base">{DESCRIPTION}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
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
        <Link
          href="/blog/verity-trust-before-automation"
          className="inline-flex items-center gap-3 self-start rounded-md bg-current/10 px-4 py-2 font-slab text-xs sm:px-5 sm:py-2.5 sm:text-sm transition-colors hover:bg-current/20"
        >
          Read case study <span aria-hidden>→</span>
        </Link>
      </div>

      <div className="relative aspect-video overflow-hidden lg:aspect-auto lg:min-h-52 ring-1 ring-current/15 lg:col-span-2">
        {/* Animated GIF: the optimizer would only flatten it, so serve it as-is. */}
        <Image
          loading="eager"
          src="/verity-demo.gif"
          alt="Verity product screens"
          fill
          unoptimized
          sizes="(min-width: 1024px) 66vw, 100vw"
          className="object-cover object-top"
        />
      </div>
    </div>
  </div>
);

export default VerityCard;
