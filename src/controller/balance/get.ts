import Balance from "../../class/Balance";
import { Request, Response } from "express";
import Session from "../../class/Session";

export default async function get(req: Request, res: Response, balance: Balance, session: Session) {
    try {
        const detail = await session.detail(req.headers['x-session'] as string)
        res.json({
            error: false,
            msg: null,
            data: await balance.get(detail.id)
        })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}