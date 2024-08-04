import { Request, Response } from 'express'
import Task from '../../class/Task'

export default async function remove(req: Request, res: Response, task: Task) {
    try {
        const {alias} = req.body
        const session = req.headers['x-session'] as string
        await task.remove(alias, session)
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