require('dotenv').config()

import Server from "./class/Server"

// @ts-ignore
const server = new Server(process.env.SERVER_PORT)
server.start()