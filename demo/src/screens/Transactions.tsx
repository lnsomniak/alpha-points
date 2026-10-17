import { VIEWER, memberById, pointsOf } from "../data/chapter";
import { formatMonthDayYear } from "../data/dates";
import { CATEGORY_LABEL, recentFirst } from "../data/derive";
import { TRANSACTIONS } from "../data/transactions";
import { categoryBadge } from "../ui";

export function Transactions() {
  const transactions = recentFirst(TRANSACTIONS.filter((t) => t.studentId === VIEWER.id));

  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">📊 Transaction History</h1>
        <a href="#/dashboard" className="text-hbsa-gold hover:underline">
          ← Back to Dashboard
        </a>
      </div>

      <div className="bg-white/5 rounded-xl p-6 border border-white/10">
        <table className="w-full">
          <thead>
            <tr className="text-left text-gray-400 border-b border-white/10">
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
                <tr key={txn.id} className="border-b border-white/5">
                  <td className="py-4 text-gray-400">{formatMonthDayYear(txn.createdAt)}</td>
                  <td className="py-4">{txn.reason}</td>
                  <td className="py-4">
                    <span className={`px-2 py-1 rounded text-sm ${categoryBadge(txn.category, false)}`}>
                      {CATEGORY_LABEL[txn.category]}
                    </span>
                  </td>
                  <td className="py-4 text-gray-400">{addedBy ? addedBy.firstName || addedBy.username : "System"}</td>
                  <td className={`py-4 text-right font-bold ${txn.amount > 0 ? "text-green-400" : "text-red-400"}`}>
                    {txn.amount > 0 && "+"}
                    {txn.amount}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-6 text-center text-gray-400">
        Total: <span className="font-bold text-hbsa-gold">{pointsOf(VIEWER)} points</span>
      </div>
    </>
  );
}
