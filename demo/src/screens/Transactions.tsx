import { VIEWER, memberById, pointsOf } from "../data/chapter";
import { formatMonthDayYear } from "../data/dates";
import { recentFirst } from "../data/derive";
import { CATEGORIES, say } from "../copy";
import { TRANSACTIONS } from "../data/transactions";
import { categoryBadge } from "../ui";

export function Transactions() {
  const transactions = recentFirst(TRANSACTIONS.filter((t) => t.studentId === VIEWER.id));

  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">📊 Transaction History</h1>
        <a href="#/dashboard" className="text-accent-ink hover:underline">
          ← Back to Dashboard
        </a>
      </div>

      <div className="bg-surface rounded-xl p-6 border border-line">
        <table className="w-full">
          <thead>
            <tr className="text-left text-muted border-b border-line">
              <th className="pb-4">Date</th>
              <th className="pb-4">Reason</th>
              <th className="pb-4">Category</th>
              <th className="pb-4">Added By</th>
              <th className="pb-4 text-right">Points</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((txn) => {
              const addedBy = memberById(txn.addedById);
              return (
                <tr key={txn.id} className="border-b border-line/50">
                  <td className="py-4 text-muted">{formatMonthDayYear(txn.createdAt)}</td>
                  <td className="py-4">{txn.reason}</td>
                  <td className="py-4">
                    <span className={`px-2 py-1 rounded text-sm ${categoryBadge(txn.category, false)}`}>
                      {say(CATEGORIES[txn.category])}
                    </span>
                  </td>
                  <td className="py-4 text-muted">{addedBy ? addedBy.firstName || addedBy.username : "System"}</td>
                  <td className={`py-4 text-right font-bold ${txn.amount > 0 ? "text-gain" : "text-loss"}`}>
                    {txn.amount > 0 && "+"}
                    {txn.amount}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-6 text-center text-muted">
        Total: <span className="font-bold text-accent-ink">{pointsOf(VIEWER)} points</span>
      </div>
    </>
  );
}
