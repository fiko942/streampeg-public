import { Request, Response } from 'express'
import Task from '../../class/Task'

export default async function stop(req: Request, res: Response, task: Task) {
    try {
        const {alias} = req.body
        await task.stop(alias)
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