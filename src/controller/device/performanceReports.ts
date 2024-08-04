import {Request, Response} from 'express'
import Device from '../../class/Device'

export default async function performanceReports(req: Request, res: Response, device: Device) {
    try {
        const days = parseInt(req.query.days as string)
        const data = await device.performanceReports(days)
        res.json({
            error: false,
            msg: null,
            data
        })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}