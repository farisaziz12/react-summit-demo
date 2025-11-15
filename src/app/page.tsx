import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold text-white mb-4 text-center">
            Caching, Payloads and Other Dark Arts
          </h1>
          <p className="text-xl text-purple-200 mb-12 text-center">
            A practical guide to the BFF pattern, payload shaping, and smart data fetching
          </p>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* Demo 1 */}
            <Link
              href="/demo/1"
              className="group bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-6 hover:bg-white/20 transition-all"
            >
              <div className="text-red-400 text-sm font-semibold mb-2">
                ANTI-PATTERN
              </div>
              <h2 className="text-2xl font-bold text-white mb-2 group-hover:text-purple-300 transition-colors">
                Demo 1
              </h2>
              <h3 className="text-lg font-semibold text-purple-200 mb-3">
                Naive Client Fetching
              </h3>
              <p className="text-gray-300 text-sm">
                See the problems with bloated payloads, multiple parallel client requests,
                and fragile useEffect patterns that refetch accidentally.
              </p>
              <div className="mt-4 text-purple-400 text-sm font-medium">
                View Demo →
              </div>
            </Link>

            {/* Demo 2 */}
            <Link
              href="/demo/2"
              className="group bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-6 hover:bg-white/20 transition-all"
            >
              <div className="text-yellow-400 text-sm font-semibold mb-2">
                BETTER
              </div>
              <h2 className="text-2xl font-bold text-white mb-2 group-hover:text-purple-300 transition-colors">
                Demo 2
              </h2>
              <h3 className="text-lg font-semibold text-purple-200 mb-3">
                BFF Pattern
              </h3>
              <p className="text-gray-300 text-sm">
                Introduce a Backend For Frontend that handles complexity server-side
                and returns only the shaped data your UI needs.
              </p>
              <div className="mt-4 text-purple-400 text-sm font-medium">
                View Demo →
              </div>
            </Link>

            {/* Demo 3 */}
            <Link
              href="/demo/3"
              className="group bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-6 hover:bg-white/20 transition-all"
            >
              <div className="text-green-400 text-sm font-semibold mb-2">
                BEST PRACTICE
              </div>
              <h2 className="text-2xl font-bold text-white mb-2 group-hover:text-purple-300 transition-colors">
                Demo 3
              </h2>
              <h3 className="text-lg font-semibold text-purple-200 mb-3">
                BFF + TanStack Query
              </h3>
              <p className="text-gray-300 text-sm">
                Add server prefetching with critical vs optional queries for instant
                rendering and graceful degradation.
              </p>
              <div className="mt-4 text-purple-400 text-sm font-medium">
                View Demo →
              </div>
            </Link>

            {/* Demo 4 */}
            <Link
              href="/demo/4"
              className="group bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-6 hover:bg-white/20 transition-all"
            >
              <div className="text-cyan-400 text-sm font-semibold mb-2">
                CLIENT RECOVERY
              </div>
              <h2 className="text-2xl font-bold text-white mb-2 group-hover:text-purple-300 transition-colors">
                Demo 4
              </h2>
              <h3 className="text-lg font-semibold text-purple-200 mb-3">
                Short Prefetch Timeout
              </h3>
              <p className="text-gray-300 text-sm">
                Same as Demo 3 but with a 500ms prefetch timeout, demonstrating
                client-side recovery when server prefetch times out.
              </p>
              <div className="mt-4 text-purple-400 text-sm font-medium">
                View Demo →
              </div>
            </Link>
          </div>

          <div className="mt-12 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-3">
              What You'll Learn
            </h3>
            <ul className="space-y-2 text-gray-300">
              <li className="flex items-start">
                <span className="text-purple-400 mr-2">•</span>
                <span>How bloated payloads impact performance and user experience</span>
              </li>
              <li className="flex items-start">
                <span className="text-purple-400 mr-2">•</span>
                <span>Using the BFF pattern to reduce payload size by 99%</span>
              </li>
              <li className="flex items-start">
                <span className="text-purple-400 mr-2">•</span>
                <span>Server prefetching with TanStack Query for instant page loads</span>
              </li>
              <li className="flex items-start">
                <span className="text-purple-400 mr-2">•</span>
                <span>Critical vs optional queries for resilient applications</span>
              </li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
