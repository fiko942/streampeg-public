import { Request, Response } from "express";
import Api from "../../class/Api";

/**
 * Retrieves the task statistics for a user and sends the response as JSON.
 *
 * @param {Request} req - The request object.
 * @param {Response} res - The response object.
 * @param {Api} api - The API object for accessing user data.
 * @return {Promise<void>} - A promise that resolves when the response is sent.
 */
export default async function taskStats(req: Request, res: Response, api: Api) {
    try {
        const userId = await api.getUserIdByReq(req)
        const stats = await api.taskStats(userId)
        res.json({
            error: false,
            msg: null,
            data: { stats }
        })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}