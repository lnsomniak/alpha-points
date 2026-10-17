import { FAMILIA_RANKINGS, RANKING, VIEWER, pointsOf } from "../data/chapter";
import { fullName, widthRatio } from "../data/derive";
import { FAMILIAS } from "../data/seed";
import { medal, podiumBorder, pointsTone } from "../ui";

export function Leaderboard() {
  const maxPoints = FAMILIA_RANKINGS[0]?.totalPoints ?? 0;

  return (
    <>
      <h1 className="text-3xl font-bold mb-8">🏆 Leaderboard</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white/5 rounded-xl p-6 border border-white/10">
          <h2 className="text-xl font-bold mb-6">Individual Rankings</h2>
          <div className="space-y-2">
            {RANKING.map((student, i) => {
              const position = i + 1;
              const isYou = student.id === VIEWER.id;
              const familia = FAMILIAS.find((f) => f.id === student.familiaId);
              return (
                <div
                  key={student.id}
                  className={`flex items-center justify-between rounded-lg p-3 ${position <= 3 ? "bg-white/10" : "bg-white/5"} ${podiumBorder(position)} ${isYou ? "ring-2 ring-hbsa-gold" : ""}`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-xl w-12 text-center font-bold">{medal(position)}</span>
                    <div>
                      <div className={`font-semibold ${isYou ? "text-hbsa-gold" : ""}`}>
                        {fullName(student)} {isYou && <span className="text-sm">(You)</span>}
                      </div>
                      {familia && (
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: familia.color }} />
                          {familia.name}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-xl font-bold ${pointsTone(pointsOf(student))}`}>{pointsOf(student)}</span>
                    <span className="text-gray-400 text-sm ml-1">pts</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white/5 rounded-xl p-6 border border-white/10 h-fit">
          <h2 className="text-xl font-bold mb-6">🏁 Familia Race</h2>
          <div className="space-y-6">
            {FAMILIA_RANKINGS.map((familia, i) => (
              <div key={familia.id} className={i === 0 ? "bg-white/10 p-4 rounded-lg" : ""}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xl font-bold">{medal(i + 1)}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: familia.color }} />
                        <span className="font-semibold">{familia.name}</span>
                      </div>
                      <div className="text-sm text-gray-400">{familia.memberCount} members</div>
                    </div>
                  </div>
                  <span className="text-xl font-bold" style={{ color: familia.color }}>
                    {familia.totalPoints}
                  </span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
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
