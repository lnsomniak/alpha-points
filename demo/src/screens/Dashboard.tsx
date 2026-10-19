import { FAMILIA_RANKINGS, TOTALS, VIEWER, memberById, pointsOf } from "../data/chapter";
import { formatMonthDay, formatMonthDayYear } from "../data/dates";
import {
  CATEGORY_LABEL,
  ROLE_LABEL,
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
import { t } from "../copy";
import { categoryBadge, familiaMark, familiaText, roleBadge } from "../ui";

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
              Welcome back, <span className="text-accent-ink">{user.firstName || user.username}</span>! 🏎️
            </h1>
            {familia && (
              <p className="text-muted mt-1">
                Racing for <span style={{ color: familiaText(familia.id) }}>{familia.name}</span>
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted">Role:</span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${roleBadge(user.role)}`}>
              {ROLE_LABEL[user.role]}
            </span>
          </div>
        </div>

        <div className="bg-surface rounded-xl p-6 border border-line">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Activity Streak</h2>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-muted">This Semester:</span>
              {streak > 0 ? (
                <span className="text-gain font-bold">
                  🔥 {streak} week{streak !== 1 && "s"} active
                </span>
              ) : (
                <span className="text-warn">● Inactive this week</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted">16 weeks ago</span>
            <div role="group" aria-label={t("streakWeeks")} className="flex gap-1 flex-1 justify-center">
              {streakData.map((week, i) => (
                <div key={week.weekStart} className="relative group">
                  <div
                    tabIndex={0}
                    role="img"
                    aria-label={`${formatMonthDay(week.weekStart)} - ${formatMonthDay(week.weekEnd)}: ${week.isActive ? `+${week.points} pts` : "No activity"}`}
                    className={`w-6 h-6 rounded flex items-center justify-center text-sm font-bold leading-none ${week.isActive ? "bg-gain-mark text-on-gain-mark" : "bg-line"} ${i === streakData.length - 1 && week.isActive ? "ring-2 ring-gain-mark" : ""}`}
                  >
                    {week.isActive && <span aria-hidden="true">✓</span>}
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-raised-2 border border-line rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity pointer-events-none z-10"
                  >
                    {formatMonthDay(week.weekStart)} - {formatMonthDay(week.weekEnd)}
                    <br />
                    {week.isActive ? (
                      <span className="text-gain">+{week.points} pts</span>
                    ) : (
                      <span className="text-muted">No activity</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <span className="text-xs text-muted">Now</span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-surface rounded-xl p-5 border border-line text-center">
            <div className="text-3xl font-bold text-accent-ink">{points}</div>
            <div className="text-muted text-sm mt-1">Total Points</div>
          </div>
          <div className="bg-surface rounded-xl p-5 border border-line text-center">
            <div className="text-3xl font-bold text-info">#{rank ?? "—"}</div>
            <div className="text-muted text-sm mt-1">Your Rank</div>
          </div>
          <div className="bg-surface rounded-xl p-5 border border-line text-center">
            <div className="text-3xl">{current?.emoji ?? "🏁"}</div>
            <div className="text-muted text-sm mt-1">{current?.name ?? "Getting Started"}</div>
          </div>
          <div className="bg-surface rounded-xl p-5 border border-line text-center">
            {familia ? (
              <>
                <div className="text-3xl font-bold" style={{ color: familiaText(familia.id) }}>
                  {familia.totalPoints}
                </div>
                <div className="text-muted text-sm mt-1">Familia Points</div>
              </>
            ) : (
              <>
                <div className="text-3xl">—</div>
                <div className="text-muted text-sm mt-1">No Familia</div>
              </>
            )}
          </div>
        </div>

        {next && (
          <div className="bg-surface rounded-xl p-5 border border-line">
            <div className="flex justify-between items-center mb-3">
              <span className="text-muted">
                Progress to {next.emoji} {next.name}
              </span>
              <span className="text-accent-ink font-bold">{pointsToNext} pts to go</span>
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
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">📊 Activity History</h2>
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
                          <span className="text-ink">{txn.reason}</span>
                        </div>
                        <div className="text-sm text-muted mt-1 flex items-center gap-2 flex-wrap">
                          <span className={`px-2 py-0.5 rounded text-xs ${categoryBadge(txn.category, true)}`}>
                            {CATEGORY_LABEL[txn.category]}
                          </span>
                          {addedBy && <span>• Added by {addedBy.firstName || addedBy.username}</span>}
                        </div>
                      </div>
                      <div className="text-xs text-muted ml-2">{formatMonthDay(txn.createdAt)}</div>
                    </div>
                    {txn.eventName && (
                      <div className="mt-2 p-2 bg-raised-2 rounded text-sm text-ink-soft border-l-2 border-info-mark">
                        📅 {txn.eventName}
                        {txn.eventDate && ` • ${formatMonthDayYear(txn.eventDate)}`}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {transactions.length > 0 && (
              <a href="#/transactions" className="block mt-4 text-center text-accent-ink hover:underline text-sm">
                View All Transactions →
              </a>
            )}
          </div>

          {familia && (
            <div className="bg-surface rounded-xl p-6 border border-line">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="w-4 h-4 rounded-full" style={{ backgroundColor: familiaMark(familia.id) }} />
                {familia.name}
              </h2>
              <p className="text-muted text-sm mb-4">Top performers in your Familia:</p>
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
                          {fullName(member)} {isYou && <span className="text-xs">(You)</span>}
                        </span>
                      </div>
                      <span className="font-bold">{pointsOf(member)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 pt-4 border-t border-line text-center">
                <span className="text-muted text-sm">Familia Total: </span>
                <span className="font-bold text-lg" style={{ color: familiaText(familia.id) }}>
                  {familia.totalPoints} pts
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-1">
        <div className="bg-surface rounded-xl p-6 border border-line sticky top-6">
          <h2 className="text-lg font-semibold mb-4">🏆 Points Rubric</h2>
          <p className="text-muted text-sm mb-4">Here's how you can earn points:</p>
          <div className="space-y-4">
            {rubricByCategory(RUBRIC).map(([category, items]) => (
              <div key={category}>
                <h3 className="text-sm font-medium text-ink-soft mb-2">{category}</h3>
                <div className="space-y-2">
                  {items.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-start justify-between gap-2 p-2 bg-raised rounded hover:bg-raised-2 transition"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium">{item.name}</div>
                        {item.description && <div className="text-xs text-muted mt-0.5">{item.description}</div>}
                        {item.maxPerSemester && (
                          <div className="text-xs text-muted mt-0.5">Max {item.maxPerSemester}/semester</div>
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
            <div className="text-xs text-muted text-center">Questions? Ask your Big or an Officer!</div>
          </div>
        </div>
      </div>
    </div>
  );
}
