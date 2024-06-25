export default {}

declare global {
    type BalanceHistoryType = "topup" | "task_usage"

    interface TransactionHistory {
        amount: number;
        balanceAfterUpdated: number;
        title: string;
        description: string | null;
        at: number;
        type: BalanceHistoryType
    }
}