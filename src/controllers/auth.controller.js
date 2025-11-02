import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import User from "../models/user.models.js";
import jwt from "jsonwebtoken"
import transporter from "../config/nodemailer.js";
import bcrypt from "bcryptjs";

const register = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name.trim() || !email.trim() || !password.trim())
    throw new ApiError("all fields are required", 400);

  const isExists = await User.findOne({ email });

  if (isExists) {
    res.status(400).json(new ApiResponse("User already exists", null, 400));
  }

  const user = new User({ name, email, password });
  await user.save();

  const token = jwt.sign({id: user._id},process.env.JWT_SECRET, {expiresIn: '7d'});

  res.cookie('token',token,{
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
    maxAge: 7*24*60*60*1000
  })

  // send a email to new user
  const mailOptions = {
    from: process.env.SENDER_EMAIL,
    to: email,
    subject: 'Welcome to Manasa Project',
    text: `Hey user, you account has been successfully created for mail: ${email} `
  }
  
  await transporter.sendMail(mailOptions)
  
  const result = await User.findOne({ email });
  if (result) {
    return res
      .status(201)
      .json(new ApiResponse("User registered successfully", user, 201));
  }
  return res.status(500).json(new ApiError("User cannot be registed", 500));
});

const login = asyncHandler(async (req,res,next) => {
    const {email, password} = req.body

    if(!email || !password){
        res.status(400).json(new ApiResponse("Email and password are required", null, 400))
    }

    const user = await User.findOne({email})
    if(!user){
        res.status(400).json(new ApiResponse("Invalid email or password", null, 400))
    }

    const isMatch = await user.comparePassword(password)
    if(!isMatch) res.status(401).json(new ApiError("Invalid email or password", 400))

    const token = jwt.sign({id: user._id},process.env.JWT_SECRET, {expiresIn: '7d'})

    res.cookie('token',token,{
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
        maxAge: 7*24*60*60*1000
    })

    res.status(200).json(new ApiResponse('Login Successfull', user, 200))
})

const logout = asyncHandler(async (req,res,next) => {
    res.clearCookie('token',{
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
        maxAge: 7*24*60*60*1000
    })

    res.status(200).json(new ApiResponse('User Logged out', null, 200))
})

const sendVerificationOtp = asyncHandler(async (req,res,next) => {

  const {userId} = req.body

  const user = await User.findById(userId);
  if(user.isAccountVerified){
    res.status(400).json(new ApiResponse('Account already verified',user,400))
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));

  user.verifyOtp = otp;
  user.verifyOtpExpireAt = Date.now() + 24*60*60*1000

  await user.save()

  const mailOptions = {
    from: process.env.SENDER_EMAIL,
    to: user.email,
    subject: 'Accout Verification Otp',
    text: `Your otp is ${otp}, verify your account using this OTP`
  }

  await transporter.sendMail(mailOptions)

  res.status(200).json(
    new ApiResponse('Otp sent successfully',user,200)
  )
})

const verifyEmail = asyncHandler(async (req,res,next) => {
  const {otp, userId} = req.body

  const user = await User.findById(userId)
  if(!user) res.status(400).json(new ApiError('User not found', 400))

  if(user.verifyOtp === '' || user.verifyOtp !== otp)
    throw  new ApiError('Invalid OTP', 401)

  if(user.verifyOtpExpireAt < Date.now()){
    throw new ApiError('OTP Expired',401)
  }

    user.isAccountVerified = true
    user.verifyOtp = ''
    user.verifyOtpExpireAt = 0

    await user.save()
    
    res.status(200).json(new ApiResponse('User Authentication successfull',user,200))

})

const isAuthenticated = async (req,res) => {
  try {
    res.status(200).json(new ApiResponse('Authenticated User',null,200))
  } catch (error) {
    res.status(400).json(new ApiError('User not authenticated',400))
  }
}

const sendResetOtp = asyncHandler(async (req,res,next) => {
  const {email} = req.body
  
  if(!email){
    throw new ApiError('Email is required',400)
  }

  const user = await User.findOne({email})
  if(!user){
    throw new ApiError('User does not exist',400)
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));

  user.resetOtp = otp;
  user.resetOtpExpireAt = Date.now() + 15*60*1000
  await user.save()

  const mailOptions = {
    from: process.env.SENDER_EMAIL,
    to: user.email,
    subject: 'Password Reset Otp',
    text: `Your otp is ${otp},reset your password using this OTP`
  }

  await transporter.sendMail(mailOptions)

  res.status(200).json(
    new ApiResponse('Reset Otp sent successfully',user,200)
  )
})

const resetPassword = asyncHandler(async (req,res,next) => {
  const {email, otp, newPassword} = req.body;

  if(!email || !otp || !newPassword){
    res.status(400).json(new ApiResponse('All fields are required', null, 400))
  }

  const user = await User.findOne({email})
  if(!user){
    throw new ApiError('User does not exist',400)
  }

  if(user.resetOtp === '' || user.resetOtp !== otp){
    throw new ApiError('Invalid OTP',400)
  }
  if(user.resetOtpExpireAt < Date.now()){
    throw new ApiError('OTP Expired',400)
  }

  const hashedPassword = await bcrypt.hash(newPassword,10)

  user.password = hashedPassword
  user.resetOtp = ''
  user.resetOtpExpireAt = 0

 await user.save()

 return res.status(200).json(new ApiResponse('Password reset successfull',user,200))
})

export { register, login, logout, sendVerificationOtp, verifyEmail, isAuthenticated, sendResetOtp, resetPassword};
