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
import { categoryBadge, roleBadge } from "../ui";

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
              Welcome back, <span className="text-hbsa-gold">{user.firstName || user.username}</span>! 🏎️
            </h1>
            {familia && (
              <p className="text-gray-400 mt-1">
                Racing for <span style={{ color: familia.color }}>{familia.name}</span>
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-400">Role:</span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${roleBadge(user.role)}`}>
              {ROLE_LABEL[user.role]}
            </span>
          </div>
        </div>

        <div className="bg-white/5 rounded-xl p-6 border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Activity Streak</h2>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-gray-400">This Semester:</span>
              {streak > 0 ? (
                <span className="text-green-400 font-bold">
                  🔥 {streak} week{streak !== 1 && "s"} active
                </span>
              ) : (
                <span className="text-orange-400">● Inactive this week</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">16 weeks ago</span>
            <div className="flex gap-1 flex-1 justify-center">
              {streakData.map((week, i) => (
                <div key={week.weekStart} className="relative group">
                  <div
                    className={`w-6 h-6 rounded ${week.isActive ? "bg-green-500" : "bg-white/10"} ${i === streakData.length - 1 && week.isActive ? "ring-2 ring-green-400" : ""}`}
                  />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black/90 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    {formatMonthDay(week.weekStart)} - {formatMonthDay(week.weekEnd)}
                    <br />
                    {week.isActive ? (
                      <span className="text-green-400">+{week.points} pts</span>
                    ) : (
                      <span className="text-gray-400">No activity</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <span className="text-xs text-gray-500">Now</span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/5 rounded-xl p-5 border border-white/10 text-center">
            <div className="text-3xl font-bold text-hbsa-gold">{points}</div>
            <div className="text-gray-400 text-sm mt-1">Total Points</div>
          </div>
          <div className="bg-white/5 rounded-xl p-5 border border-white/10 text-center">
            <div className="text-3xl font-bold text-blue-400">#{rank ?? "—"}</div>
            <div className="text-gray-400 text-sm mt-1">Your Rank</div>
          </div>
          <div className="bg-white/5 rounded-xl p-5 border border-white/10 text-center">
            <div className="text-3xl">{current?.emoji ?? "🏁"}</div>
            <div className="text-gray-400 text-sm mt-1">{current?.name ?? "Getting Started"}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-5 border border-white/10 text-center">
            {familia ? (
              <>
                <div className="text-3xl font-bold" style={{ color: familia.color }}>
                  {familia.totalPoints}
                </div>
                <div className="text-gray-400 text-sm mt-1">Familia Points</div>
              </>
            ) : (
              <>
                <div className="text-3xl">—</div>
                <div className="text-gray-400 text-sm mt-1">No Familia</div>
              </>
            )}
          </div>
        </div>

        {next && (
          <div className="bg-white/5 rounded-xl p-5 border border-white/10">
            <div className="flex justify-between items-center mb-3">
              <span className="text-gray-400">
                Progress to {next.emoji} {next.name}
              </span>
              <span className="text-hbsa-gold font-bold">{pointsToNext} pts to go</span>
            </div>
            <div className="h-3 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-hbsa-red to-hbsa-gold rounded-full transition-all duration-500"
                style={{ width: `${widthRatio(points, next.threshold)}%` }}
              />
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white/5 rounded-xl p-6 border border-white/10">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">📊 Activity History</h2>
            <div className="space-y-3">
              {transactions.map((txn) => {
                const addedBy = memberById(txn.addedById);
                return (
                  <div key={txn.id} className="bg-white/5 rounded-lg p-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${txn.amount > 0 ? "text-green-400" : "text-red-400"}`}>
                            {txn.amount > 0 && "+"}
                            {txn.amount}
                          </span>
                          <span className="text-white">{txn.reason}</span>
                        </div>
                        <div className="text-sm text-gray-400 mt-1 flex items-center gap-2 flex-wrap">
                          <span className={`px-2 py-0.5 rounded text-xs ${categoryBadge(txn.category, true)}`}>
                            {CATEGORY_LABEL[txn.category]}
                          </span>
                          {addedBy && <span>• Added by {addedBy.firstName || addedBy.username}</span>}
                        </div>
                      </div>
                      <div className="text-xs text-gray-500 ml-2">{formatMonthDay(txn.createdAt)}</div>
                    </div>
                    {txn.eventName && (
                      <div className="mt-2 p-2 bg-white/5 rounded text-sm text-gray-300 border-l-2 border-blue-500">
                        📅 {txn.eventName}
                        {txn.eventDate && ` • ${formatMonthDayYear(txn.eventDate)}`}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {transactions.length > 0 && (
              <a href="#/transactions" className="block mt-4 text-center text-hbsa-gold hover:underline text-sm">
                View All Transactions →
              </a>
            )}
          </div>

          {familia && (
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="w-4 h-4 rounded-full" style={{ backgroundColor: familia.color }} />
                {familia.name}
              </h2>
              <p className="text-gray-400 text-sm mb-4">Top performers in your Familia:</p>
              <div className="space-y-2">
                {familiaMembers.map((member, i) => {
                  const isYou = member.id === user.id;
                  return (
                    <div
                      key={member.id}
                      className={`flex items-center justify-between ${isYou ? "bg-hbsa-gold/20 border border-hbsa-gold/30" : "bg-white/5"} rounded-lg p-3`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-gray-400 text-sm w-6">#{i + 1}</span>
                        <span className={`font-medium ${isYou ? "text-hbsa-gold" : ""}`}>
                          {fullName(member)} {isYou && <span className="text-xs">(You)</span>}
                        </span>
                      </div>
                      <span className="font-bold">{pointsOf(member)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 pt-4 border-t border-white/10 text-center">
                <span className="text-gray-400 text-sm">Familia Total: </span>
                <span className="font-bold text-lg" style={{ color: familia.color }}>
                  {familia.totalPoints} pts
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-1">
        <div className="bg-white/5 rounded-xl p-6 border border-white/10 sticky top-6">
          <h2 className="text-lg font-semibold mb-4">🏆 Points Rubric</h2>
          <p className="text-gray-400 text-sm mb-4">Here's how you can earn points:</p>
          <div className="space-y-4">
            {rubricByCategory(RUBRIC).map(([category, items]) => (
              <div key={category}>
                <h3 className="text-sm font-medium text-gray-300 mb-2">{category}</h3>
                <div className="space-y-2">
                  {items.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-start justify-between gap-2 p-2 bg-white/5 rounded hover:bg-white/10 transition"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium">{item.name}</div>
                        {item.description && <div className="text-xs text-gray-400 mt-0.5">{item.description}</div>}
                        {item.maxPerSemester && (
                          <div className="text-xs text-gray-500 mt-0.5">Max {item.maxPerSemester}/semester</div>
                        )}
                      </div>
                      <span className="text-green-400 font-bold text-sm whitespace-nowrap">+{item.points}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-4 border-t border-white/10">
            <div className="text-xs text-gray-500 text-center">Questions? Ask your Big or an Officer!</div>
          </div>
        </div>
      </div>
    </div>
  );
}
