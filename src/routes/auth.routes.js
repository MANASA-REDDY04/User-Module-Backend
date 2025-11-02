import {Router} from 'express'
import { register, login, logout, sendVerificationOtp, verifyEmail, isAuthenticated, sendResetOtp, resetPassword } from '../controllers/auth.controller.js'
import userAuth from '../middlewares/auth.middewares.js'

const router = Router()

router.route('/').get((req,res) => res.send('API USER'))
router.route('/register').post(register)
router.route('/login').post(login)
router.route('/logout').post(logout)
router.route('/send-verify-otp').post(userAuth,sendVerificationOtp)
router.route('/verify-account').post(userAuth,verifyEmail)
router.route('/is-auth').post(userAuth, isAuthenticated)
router.route('/send-reset-otp').post(sendResetOtp)
router.route('/reset-password').post(resetPassword)

export default router