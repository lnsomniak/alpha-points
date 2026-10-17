import { FAMILIA_RANKINGS, RANKING, pointsOf } from "../data/chapter";
import { fullName, widthRatio } from "../data/derive";
import { FAMILIAS } from "../data/seed";
import { medal, podiumBorder, pointsTone } from "../ui";

export function Home() {
  const top = RANKING.slice(0, 10);
  const totalPoints = RANKING.reduce((sum, m) => sum + pointsOf(m), 0);
  const maxPoints = FAMILIA_RANKINGS[0]?.totalPoints ?? 0;

  return (
    <>
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold mb-4">
          🏎️ <span className="text-hbsa-gold">Alpfa Points</span>
        </h1>
        <p className="text-xl text-gray-300 mb-6">Earn points. Compete with your Familia. Rise to the top.</p>
        <div className="flex justify-center gap-8 text-center">
          <div className="bg-white/5 rounded-lg p-6 min-w-[150px]">
            <div className="text-4xl font-bold text-hbsa-gold">{RANKING.length}</div>
            <div className="text-gray-400">Active Members</div>
          </div>
          <div className="bg-white/5 rounded-lg p-6 min-w-[150px]">
            <div className="text-4xl font-bold text-green-400">{totalPoints}</div>
            <div className="text-gray-400">Total Points</div>
          </div>
          <div className="bg-white/5 rounded-lg p-6 min-w-[150px]">
            <div className="text-4xl font-bold text-blue-400">{FAMILIA_RANKINGS.length}</div>
            <div className="text-gray-400">Familias</div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white/5 rounded-xl p-6 border border-white/10">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">🏆 Top Performers</h2>
          <div className="space-y-3">
            {top.map((student, i) => {
              const familia = FAMILIAS.find((f) => f.id === student.familiaId);
              return (
                <div
                  key={student.id}
                  className={`flex items-center justify-between bg-white/5 rounded-lg p-3 ${podiumBorder(i + 1)}`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-2xl w-10 text-center">{medal(i + 1)}</span>
                    <div>
                      <div className="font-semibold">{fullName(student)}</div>
                      {familia && <div className="text-sm text-gray-400">{familia.name}</div>}
                    </div>
                  </div>
                  <div className={`text-xl font-bold ${pointsTone(pointsOf(student))}`}>{pointsOf(student)} pts</div>
                </div>
              );
            })}
          </div>
          <a href="#/leaderboard" className="block mt-6 text-center text-hbsa-gold hover:underline">
            View Full Leaderboard →
          </a>
        </div>

        <div className="bg-white/5 rounded-xl p-6 border border-white/10">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">🏁 Familia Race</h2>
          <div className="space-y-4">
            {FAMILIA_RANKINGS.map((familia) => (
              <div key={familia.id} className="relative">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="w-4 h-4 rounded-full" style={{ backgroundColor: familia.color }} />
                    <span className="font-semibold">{familia.name}</span>
                    <span className="text-sm text-gray-400">({familia.memberCount} members)</span>
                  </div>
                  <span className="font-bold">{familia.totalPoints} pts</span>
                </div>
                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${widthRatio(familia.totalPoints, maxPoints)}%`, backgroundColor: familia.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
