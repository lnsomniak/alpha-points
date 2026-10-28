import { FAMILIA_RANKINGS, TOTALS, VIEWER, memberById, pointsOf } from "../data/chapter";
import { formatMonthDay, formatMonthDayYear } from "../data/dates";
import {
  activityStreak,
  byPointsDesc,
  currentStreak,
  fullName,
  milestoneStatus,
  rankOf,
  recentFirst,
  rubricByCategory,
  widthRatio,
} from "../data/derive";
import { MEMBERS, RUBRIC, TODAY } from "../data/seed";
import { TRANSACTIONS } from "../data/transactions";
import { eventName, reasonText } from "../activity";
import { CATEGORIES, MILESTONES, ROLES, RUBRIC_GROUPS, RUBRIC_TEXT, say, t, template, tp } from "../copy";
import { categoryBadge, familiaMark, familiaText, fill, roleBadge } from "../ui";

export function Dashboard() {
  const user = VIEWER;
  const points = pointsOf(user);
  const familia = FAMILIA_RANKINGS.find((f) => f.id === user.familiaId) ?? null;
  const transactions = recentFirst(TRANSACTIONS.filter((t) => t.studentId === user.id)).slice(0, 10);
  const rank = rankOf(user, MEMBERS, TOTALS);
  const familiaMembers = familia
    ? byPointsDesc(
        MEMBERS.filter((m) => m.familiaId === familia.id && m.isOfficialMember),

        TOTALS,

      ).slice(0, 5)
    : [];
  const { current, next, pointsToNext } = milestoneStatus(points);
  const streakData = activityStreak(TRANSACTIONS, user.id, TODAY, 16);
  const streak = currentStreak(TRANSACTIONS, user.id, TODAY);

  return (
    <div className="grid lg:grid-cols-4 gap-6">
      <div className="lg:col-span-3 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              {fill(template("dashWelcome"), { name: <span className="text-accent-ink">{user.firstName || user.username}</span> })}
            </h1>
            {familia && (
              <p className="text-muted mt-1">
                {fill(template("dashRacingFor"), { familia: <span style={{ color: familiaText(familia.id) }}>{familia.name}</span> })}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted">{t("dashRole")}</span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${roleBadge(user.role)}`}>
              {say(ROLES[user.role])}
            </span>
          </div>
        </div>

        <div className="bg-surface rounded-xl p-6 border border-line">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">{t("streakTitle")}</h2>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-muted">{t("streakSemester")}</span>
              {streak > 0 ? (
                <span className="text-gain font-bold">{tp("streakActive", streak)}</span>
              ) : (
                <span className="text-warn">{t("streakInactive")}</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted">{t("streakStart")}</span>
            <div role="group" aria-label={t("streakWeeks")} className="flex gap-1 flex-1 justify-center">
              {streakData.map((week, i) => (
                <div key={week.weekStart} className="relative group">
                  <div
                    tabIndex={0}
                    role="img"
                    aria-label={t("weekLabel", {
                      start: formatMonthDay(week.weekStart),
                      end: formatMonthDay(week.weekEnd),
                      status: week.isActive ? t("weekPoints", { n: week.points }) : t("weekNone"),
                    })}
                    className={`w-6 h-6 rounded flex items-center justify-center text-sm font-bold leading-none ${week.isActive ? "bg-gain-mark text-on-gain-mark" : "bg-line"} ${i === streakData.length - 1 && week.isActive ? "ring-2 ring-gain-mark" : ""}`}
                  >
                    {week.isActive && <span aria-hidden="true">✓</span>}
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-raised-2 border border-line rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity pointer-events-none z-10"
                  >
                    {t("weekRange", { start: formatMonthDay(week.weekStart), end: formatMonthDay(week.weekEnd) })}
                    <br />
                    {week.isActive ? (
                      <span className="text-gain">{t("weekPoints", { n: week.points })}</span>
                    ) : (
                      <span className="text-muted">{t("weekNone")}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <span className="text-xs text-muted">{t("streakNow")}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-surface rounded-xl p-5 border border-line text-center">
            <div className="text-3xl font-bold text-accent-ink">{points}</div>
            <div className="text-muted text-sm mt-1">{t("statTotal")}</div>
          </div>
          <div className="bg-surface rounded-xl p-5 border border-line text-center">
            <div className="text-3xl font-bold text-info">#{rank ?? "—"}</div>
            <div className="text-muted text-sm mt-1">{t("statRank")}</div>
          </div>
          <div className="bg-surface rounded-xl p-5 border border-line text-center">
            <div className="text-3xl">{current?.emoji ?? "🏁"}</div>
            <div className="text-muted text-sm mt-1">{current ? say(MILESTONES[current.id]) : t("milestoneNone")}</div>
          </div>
          <div className="bg-surface rounded-xl p-5 border border-line text-center">
            {familia ? (
              <>
                <div className="text-3xl font-bold" style={{ color: familiaText(familia.id) }}>
                  {familia.totalPoints}
                </div>
                <div className="text-muted text-sm mt-1">{t("statFamilia")}</div>
              </>
            ) : (
              <>
                <div className="text-3xl">—</div>
                <div className="text-muted text-sm mt-1">{t("statNoFamilia")}</div>
              </>
            )}
          </div>
        </div>

        {next && (
          <div className="bg-surface rounded-xl p-5 border border-line">
            <div className="flex justify-between items-center mb-3">
              <span className="text-muted">{t("progressTo", { emoji: next.emoji, milestone: say(MILESTONES[next.id]) })}</span>
              <span className="text-accent-ink font-bold">{t("pointsToGo", { n: pointsToNext })}</span>
            </div>
            <div className="h-3 bg-line rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-loss-mark to-accent rounded-full transition-all duration-500"
                style={{ width: `${widthRatio(points, next.threshold)}%` }}
              />
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-surface rounded-xl p-6 border border-line">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">{t("historyTitle")}</h2>
            <div className="space-y-3">
              {transactions.map((txn) => {
                const addedBy = memberById(txn.addedById);
                return (
                  <div key={txn.id} className="bg-raised rounded-lg p-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${txn.amount > 0 ? "text-gain" : "text-loss"}`}>
                            {txn.amount > 0 && "+"}
                            {txn.amount}
                          </span>
                          <span className="text-ink">{reasonText(txn.reason)}</span>
                        </div>
                        <div className="text-sm text-muted mt-1 flex items-center gap-2 flex-wrap">
                          <span className={`px-2 py-0.5 rounded text-xs ${categoryBadge(txn.category, true)}`}>
                            {say(CATEGORIES[txn.category])}
                          </span>
                          {addedBy && <span>{t("addedBy", { name: addedBy.firstName || addedBy.username })}</span>}
                        </div>
                      </div>
                      <div className="text-xs text-muted ml-2">{formatMonthDay(txn.createdAt)}</div>
                    </div>
                    {txn.event && txn.eventDate && (
                      <div className="mt-2 p-2 bg-raised-2 rounded text-sm text-ink-soft border-l-2 border-info-mark">
                        {t("eventChip", { event: eventName(txn.event), date: formatMonthDayYear(txn.eventDate) })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {transactions.length > 0 && (
              <a href="#/transactions" className="block mt-4 text-center text-accent-ink hover:underline text-sm">
                {t("viewAll")}
              </a>
            )}
          </div>

          {familia && (
            <div className="bg-surface rounded-xl p-6 border border-line">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="w-4 h-4 rounded-full" style={{ backgroundColor: familiaMark(familia.id) }} />
                {familia.name}
              </h2>
              <p className="text-muted text-sm mb-4">{t("familiaTop")}</p>
              <div className="space-y-2">
                {familiaMembers.map((member, i) => {
                  const isYou = member.id === user.id;
                  return (
                    <div
                      key={member.id}
                      className={`flex items-center justify-between ${isYou ? "bg-accent/20 border border-accent/30" : "bg-raised"} rounded-lg p-3`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-muted text-sm w-6">#{i + 1}</span>
                        <span className={`font-medium ${isYou ? "text-accent-ink" : ""}`}>
                          {fullName(member)} {isYou && <span className="text-xs">{t("you")}</span>}
                        </span>
                      </div>
                      <span className="font-bold">{pointsOf(member)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 pt-4 border-t border-line text-center">
                <span className="text-muted text-sm">{t("familiaTotal")} </span>
                <span className="font-bold text-lg" style={{ color: familiaText(familia.id) }}>
                  {t("points", { n: familia.totalPoints })}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-1">
        <div className="bg-surface rounded-xl p-6 border border-line sticky top-6">
          <h2 className="text-lg font-semibold mb-4">{t("rubricTitle")}</h2>
          <p className="text-muted text-sm mb-4">{t("rubricIntro")}</p>
          <div className="space-y-4">
            {rubricByCategory(RUBRIC).map(([category, items]) => (
              <div key={category}>
                <h3 className="text-sm font-medium text-ink-soft mb-2">{say(RUBRIC_GROUPS[category])}</h3>
                <div className="space-y-2">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-2 p-2 bg-raised rounded hover:bg-raised-2 transition"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium">{say(RUBRIC_TEXT[item.id].name)}</div>
                        <div className="text-xs text-muted mt-0.5">{say(RUBRIC_TEXT[item.id].description)}</div>
                        {item.maxPerSemester && (
                          <div className="text-xs text-muted mt-0.5">{t("rubricMax", { n: item.maxPerSemester })}</div>
                        )}
                      </div>
                      <span className="text-gain font-bold text-sm whitespace-nowrap">+{item.points}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-4 border-t border-line">
            <div className="text-xs text-muted text-center">{t("rubricQuestions")}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
