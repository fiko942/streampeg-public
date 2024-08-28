import {Socket} from "socket.io";

export default {};

declare global {
  type TaskPlatformKeys = "YOUTUBE" | "FACEBOOK" | "CUSTOM"

  interface TaskItem {
    id: number;
    alias: string;
    name: string;
    platformKey: TaskPlatformKeys,
    platformUrl: string,
    schedule: {
      enabled: boolean;
      time: number | null;
    };
    file: {
      shuffle: boolean;
      repeat: number;
      aliases: string[];
      names: string[];
    };
    streamKey: string;
    pid: number | null;
    status: {
      color: string;
      message: string;
      title: string;
    };
    statusKey: "running" | "stopped" | "restarting" | "pending";
    created: number;
    user: {
      email: string;
      id: number;
    };
    currentLiveFile: string | null;
    currentLiveIndex: number;
    infiniteLoop: boolean;
    autoStopAt: number | null
  }

  interface TaskConnection {
    socket: Socket,
    user: {
      id: number;
      email: string;
    },
    session: string
  }

  interface DecreaseBalanceItem {
    user: {
      email: string,
      id: number,
    },
    count: number;
    taskAliases: string[];
  }

  interface TodayDecimalStat {
    tasks: {
      running: number;
      pending: number;
      stopped: number;
    };
    users: number;
    deposit: number;
    decreasedSaldoByTask: number;
  }
}
