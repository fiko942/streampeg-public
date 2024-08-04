import { Request, Response } from "express";
import Auth from "../../class/Auth";

export default async function emailVerification(req: Request, res: Response, auth: Auth) {
    try {
        const {c, h} = req.query
        await auth.emailVerification(c as string, h as string)
        res.redirect(process.env.FRONTEND_URL + "/auth/emailVerificationResult?type=success")
    } catch(err) {
        res.redirect(process.env.FRONTEND_URL + "/auth/emailVerificationResult?type=error&message=" + err?.toString())
    }
}