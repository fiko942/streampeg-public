import { Request, Response } from "express";
import Auth from "../../class/Auth";

export default async function google(req: Request, res: Response, auth: Auth) {
    try {
        await auth.google(res)
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}