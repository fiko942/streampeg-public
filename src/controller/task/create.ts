import Task from "../../class/Task";
import { Request, Response } from 'express'

export default async function create(req: Request, res: Response, task: Task): Promise<void> {
    try {
        const session = req.headers['x-session'] as string
        const { name, schedule, shuffleFile, repeatFile, aliases, streamKey, infiniteLoop } = req.body
        await task.create({ name, session, schedule, shuffleFile, repeatFile, aliases, streamKey, infiniteLoop })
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