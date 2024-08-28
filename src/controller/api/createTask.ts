import { Request, Response } from "express";
import Api from "../../class/Api";

export default async function createTask(req: Request, res: Response, api: Api) {
    try {
        const { name, schedule, shuffle, infiniteLoop, files, streamKey, streamUrl, repeat, autoStopAt } = req.body
        const userId = await api.getUserIdByReq(req)
        await api.createTask({
            name, schedule,
            shuffle, infiniteLoop,
            files, streamKey,
            streamUrl, userId, repeat,
            autoStopAt
        })
        res.json({
            error: false,
            msg: 'Task has been created',
        })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}