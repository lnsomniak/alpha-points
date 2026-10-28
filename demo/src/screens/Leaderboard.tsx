import { FAMILIA_RANKINGS, RANKING, VIEWER, pointsOf } from "../data/chapter";
import { fullName, widthRatio } from "../data/derive";
import { FAMILIAS } from "../data/seed";
import { t, tp } from "../copy";
import { familiaMark, familiaText, medal, podiumBorder, pointsTone } from "../ui";

export function Leaderboard() {
  const maxPoints = FAMILIA_RANKINGS[0]?.totalPoints ?? 0;

  return (
    <>
      <h1 className="text-3xl font-bold mb-8">{t("lbTitle")}</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-surface rounded-xl p-6 border border-line">
          <h2 className="text-xl font-bold mb-6">{t("lbIndividual")}</h2>
          <div className="space-y-2">
            {RANKING.map((student, i) => {
              const position = i + 1;
              const isYou = student.id === VIEWER.id;
              const familia = FAMILIAS.find((f) => f.id === student.familiaId);
              return (
                <div
                  key={student.id}
                  className={`flex items-center justify-between rounded-lg p-3 ${position <= 3 ? "bg-raised-2" : "bg-raised"} ${podiumBorder(position)} ${isYou ? "ring-2 ring-accent" : ""}`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-xl w-12 text-center font-bold">{medal(position)}</span>
                    <div>
                      <div className={`font-semibold ${isYou ? "text-accent-ink" : ""}`}>
                        {fullName(student)} {isYou && <span className="text-sm">{t("you")}</span>}
                      </div>
                      {familia && (
                        <div className="flex items-center gap-2 text-sm text-muted">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: familiaMark(familia.id) }} />
                          {familia.name}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-xl font-bold ${pointsTone(pointsOf(student))}`}>{pointsOf(student)}</span>
                    <span className="text-muted text-sm ml-1">{t("ptsUnit")}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-surface rounded-xl p-6 border border-line h-fit">
          <h2 className="text-xl font-bold mb-6">{t("familiaRace")}</h2>
          <div className="space-y-6">
            {FAMILIA_RANKINGS.map((familia, i) => (
              <div key={familia.id} className={i === 0 ? "bg-raised-2 -mx-4 p-4 rounded-lg" : ""}>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xl font-bold">{medal(i + 1)}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: familiaMark(familia.id) }} />
                        <span className="font-semibold">{familia.name}</span>
                      </div>
                      <div className="text-sm text-muted">{tp("members", familia.memberCount)}</div>
                    </div>
                  </div>
                  <span className="text-xl font-bold" style={{ color: familiaText(familia.id) }}>
                    {familia.totalPoints}
                  </span>
                </div>
                <div className="h-2 bg-line rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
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
