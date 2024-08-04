import {Request, Response} from 'express'
import Task from '../../class/Task'

export default async function getTotalDecimalTodayStat(req: Request, res: Response, task: Task): Promise<void> {
    try {
        const data = await task.getTotalDecimalTodayStat()
        res.json({
            error: false,
            msg: null,
            data
        })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}