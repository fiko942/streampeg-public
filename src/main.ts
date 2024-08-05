require('dotenv').config()
require('fix-esm').register()

import Server from "./class/Server"
import Database from "./class/Database"
import Encryption from "./class/Encryption"
import User from "./class/User"
import Session from "./class/Session"
import Auth from "./class/Auth"
import Email from "./class/Email"
import Storage from "./class/Storage"
import Task from './class/Task'
import Balance from './class/Balance'
import Device from './class/Device'
import Api from "./class/Api"

const database = new Database()
const email = new Email()
const encryption = new Encryption()
const session = new Session({ database })
const user = new User({ database, email, session })
const storage = new Storage({ database, session, user })
const balance = new Balance({ database, session, storage })
const task = new Task({ database, session, storage, balance, user })
const api = new Api({ database, user, task, storage })
const device = new Device({ database })
const auth = new Auth({ database, user, encryption, session, email, storage, balance })

// @ts-ignore
const server = new Server(process.env.SERVER_PORT, {
    auth,
    database,
    session,
    encryption,
    user,
    storage,
    task,
    balance,
    device,
    api
})
server.start()