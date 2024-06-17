require('dotenv').config()

import Server from "./class/Server"
import Database from "./class/Database"
import Encryption from "./class/Encryption"
import User from "./class/User"
import Session from "./class/Session"
import Auth from "./class/Auth"

const database = new Database()
const encryption = new Encryption()
const user = new User({ database })
const session = new Session({ database })
const auth = new Auth({ database, user, encryption, session })

// @ts-ignore
const server = new Server(process.env.SERVER_PORT, {
    auth,
    database,
    session,
    encryption,
    user,
})
server.start()