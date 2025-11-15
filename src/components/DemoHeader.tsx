import Link from "next/link";

interface DemoHeaderProps {
  stage: 1 | 2 | 3;
  title: string;
  description: string;
  badgeText: string;
  badgeColor: "red" | "yellow" | "green";
}

const badgeColors = {
  red: "bg-red-500/20 text-red-300 border-red-500/50",
  yellow: "bg-yellow-500/20 text-yellow-300 border-yellow-500/50",
  green: "bg-green-500/20 text-green-300 border-green-500/50",
};

export function DemoHeader({
  stage,
  title,
  description,
  badgeText,
  badgeColor,
}: DemoHeaderProps) {
  const otherDemos = [1, 2, 3].filter((s) => s !== stage) as (1 | 2 | 3)[];

  return (
    <div className="bg-gradient-to-r from-slate-800 to-slate-900 border-b border-slate-700 sticky top-0 z-10 shadow-lg">
      <div className="container mx-auto px-4 py-4 sm:py-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <Link
            href="/"
            className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
          >
            ← Back to Home
          </Link>
          <div className="flex gap-2 flex-wrap">
            {otherDemos.map((demoStage) => (
              <Link
                key={demoStage}
                href={`/demo/${demoStage}`}
                className="px-3 py-1.5 text-sm bg-slate-700/50 hover:bg-slate-700 text-gray-300 rounded transition-colors whitespace-nowrap"
              >
                Demo {demoStage}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-white">{title}</h1>
            <span
              className={`px-3 py-1 text-xs font-semibold border rounded-full ${badgeColors[badgeColor]} self-start`}
            >
              {badgeText}
            </span>
          </div>
          <p className="text-gray-300 text-sm sm:text-base max-w-3xl leading-relaxed">{description}</p>
        </div>
      </div>
    </div>
  );
}
