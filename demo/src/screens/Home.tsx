import { FAMILIA_RANKINGS, RANKING, pointsOf } from "../data/chapter";
import { fullName, widthRatio } from "../data/derive";
import { FAMILIAS } from "../data/seed";
import { t, tp } from "../copy";
import { familiaMark, medal, podiumBorder, pointsTone } from "../ui";

export function Home() {
  const top = RANKING.slice(0, 10);
  const totalPoints = RANKING.reduce((sum, m) => sum + pointsOf(m), 0);
  const maxPoints = FAMILIA_RANKINGS[0]?.totalPoints ?? 0;

  return (
    <>
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold mb-4">
          🏎️ <span className="text-accent-ink">Alpfa Points</span>
        </h1>
        <p className="text-xl text-ink-soft mb-6">{t("homeTagline")}</p>
        <div className="flex justify-center gap-8 text-center">
          <div className="bg-surface rounded-lg p-6 min-w-[150px]">
            <div className="text-4xl font-bold text-accent-ink">{RANKING.length}</div>
            <div className="text-muted">{t("homeMembers")}</div>
          </div>
          <div className="bg-surface rounded-lg p-6 min-w-[150px]">
            <div className="text-4xl font-bold text-gain">{totalPoints}</div>
            <div className="text-muted">{t("statTotal")}</div>
          </div>
          <div className="bg-surface rounded-lg p-6 min-w-[150px]">
            <div className="text-4xl font-bold text-info">{FAMILIA_RANKINGS.length}</div>
            <div className="text-muted">{t("homeFamilias")}</div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-surface rounded-xl p-6 border border-line">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">{t("homeTop")}</h2>
          <div className="space-y-3">
            {top.map((student, i) => {
              const familia = FAMILIAS.find((f) => f.id === student.familiaId);
              return (
                <div
                  key={student.id}
                  className={`flex items-center justify-between bg-raised rounded-lg p-3 ${podiumBorder(i + 1)}`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-2xl w-10 text-center">{medal(i + 1)}</span>
                    <div>
                      <div className="font-semibold">{fullName(student)}</div>
                      {familia && <div className="text-sm text-muted">{familia.name}</div>}
                    </div>
                  </div>
                  <div className={`text-xl font-bold ${pointsTone(pointsOf(student))}`}>{t("points", { n: pointsOf(student) })}</div>
                </div>
              );
            })}
          </div>
          <a href="#/leaderboard" className="block mt-6 text-center text-accent-ink hover:underline">
            {t("homeViewAll")}
          </a>
        </div>

        <div className="bg-surface rounded-xl p-6 border border-line">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">{t("familiaRace")}</h2>
          <div className="space-y-4">
            {FAMILIA_RANKINGS.map((familia) => (
              <div key={familia.id} className="relative">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="w-4 h-4 rounded-full" style={{ backgroundColor: familiaMark(familia.id) }} />
                    <span className="font-semibold">{familia.name}</span>
                    <span className="text-sm text-muted">{tp("membersParen", familia.memberCount)}</span>
                  </div>
                  <span className="font-bold">{t("points", { n: familia.totalPoints })}</span>
                </div>
                <div className="h-3 bg-line rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${widthRatio(familia.totalPoints, maxPoints)}%`, backgroundColor: familiaMark(familia.id) }}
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
