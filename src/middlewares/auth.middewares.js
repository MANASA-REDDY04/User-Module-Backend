import jwt from 'jsonwebtoken'
import asyncHandler from '../utils/asyncHandler.js'
import { ApiResponse } from '../utils/apiResponse.js'

const userAuth = asyncHandler(async (req, res, next) => {
    const {token} = req.cookies

    if(!token){
        res.status(400).json(new ApiResponse('Not Authorized, Login again',null,400))
    }
    const tokenDecoded = jwt.verify(token, process.env.JWT_SECRET)

    if(tokenDecoded.id){
        req.body.userId = tokenDecoded.id
    }
    else{
          res.status(400).json(new ApiResponse('Not Authorized, Login again',null,400))
    }

    next()
})

export default userAuth