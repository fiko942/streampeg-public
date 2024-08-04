export default {}

declare global {
    interface SessionDetail {
        email: string;
        id: number;
    }

    interface UserDashboardData {
        name: string;
        email: string;
        runningTask: number;
        scheduledTask: number;
        expensesToday: number;
        balance: number;
    }
}