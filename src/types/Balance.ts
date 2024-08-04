export default {}

declare global {
    type BalanceHistoryType = "topup" | "task_usage"
    type BalanceTransactionStatus = "waiting_payment" | "success" | "canceled"

    interface TransactionHistory {
        amount: number;
        balanceAfterUpdated: number;
        title: string;
        description: string | null;
        at: number;
        type: BalanceHistoryType
    }

    interface DepositResult {
        token: string;
        redirectUrl: string;
        customer: {
            name: string;
            email: string;
        }
        status: BalanceTransactionStatus;
        id: string;
        amount: number;
        at: number;
    }
}