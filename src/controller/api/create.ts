import { Request, Response } from "express";
import Session from "../../class/Session";
import Api from "../../class/Api";

/**
 * Creates an API resource with the given label and session ID.
 *
 * @param {Request} req - The request object containing the session hash and label.
 * @param {Response} res - The response object to send the result.
 * @param {Session} session - The session object to validate the session hash.
 * @param {Api} api - The API object to create the resource.
 * @return {Promise<void>} - A promise that resolves when the API resource is created.
 * @throws {Error} - Throws an error if the session hash is invalid.
 */
export default async function create(req: Request, res: Response, session: Session, api: Api) {
    try {
        const hash = req.headers['x-session'] as string
        const valid = await session.isValid(hash)
        if (!valid) { throw new Error('Invalid session!') }
        const { id } = await session.detail(hash)
        const { label } = req.body
        await api.create(label as string, id)
        res.json({
            error: false,
            msg: null,
            data: []
        })
    } catch (err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}