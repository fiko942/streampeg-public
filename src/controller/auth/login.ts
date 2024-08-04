import { Request, Response } from "express";
import Auth from "../../class/Auth";

export default async function login(req: Request, res: Response, auth: Auth) {
    try {
        const hash = await auth.login(req.body.email, req.body.password)
        res.json({
            error: false,
            msg: null,
            data: { hash }
        })
    } catch(err) {
        res.json({
            error: true,
            msg: err?.toString(),
        })
    }
}