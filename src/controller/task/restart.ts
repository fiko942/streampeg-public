import { Request, Response } from 'express'
import Task from '../../class/Task'

export default async function restart(req: Request, res: Response, task: Task) {
    try {
        const { alias } = req.body
        await task.restart(alias)
        res.json({
            error: false,
            msg: null,
            data: []
        })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}