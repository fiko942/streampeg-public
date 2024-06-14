import express, { Application } from 'express'

export default class Server {
    private port: number
    private app: Application | null
    
    constructor(port: number) {
        this.port = port
        this.app = null
    }

    public async start(): Promise<void> {
        if(this.app) { throw new Error('Application is already started!') }
        this.app = express()
        if(this.app) { this.app.listen(this.port, () => console.log(`Application is listening on port: ${this.port} 🎉🎉`)) }
    }
}