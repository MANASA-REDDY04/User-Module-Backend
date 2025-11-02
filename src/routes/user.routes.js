import express from 'express'
import userAuth from '../middlewares/auth.middewares.js'
import getUserData from '../controllers/user.controller.js'

const router = express.Router()

router.route('/data').get(userAuth,getUserData)

export default router