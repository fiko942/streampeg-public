import { Request, Response } from 'express'
import Storage from '../../class/Storage'

export default async function typedFiles(req: Request, res: Response, storage: Storage): Promise<void> {
    try {
        const session = req.headers['x-session'] as string
        const mimeTypes = req.body.types
        const folder = req.body.folder
        const data = await storage.typedFiles(session, mimeTypes, folder)
        res.json({
            error: false,
            msg: null,
            data: { files: data }
        })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}