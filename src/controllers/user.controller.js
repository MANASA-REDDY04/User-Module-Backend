import User from "../models/user.models.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";


const getUserData = asyncHandler(async (req,res) => {
    const {userId} = req.body

    if(!userId){
        throw new ApiError('Userid required',400)
    }
    const user = await User.findById(userId)
    if(!user) throw new ApiError('User does not exist',400)

    const userData = {
        name: user.name,
        accountVerified: user.isAccountVerified
    }

    res.status(200).json(new ApiResponse('User Verified',userData,200))
})

export default getUserData