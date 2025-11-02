import mongoose, {Schema} from "mongoose";
import bcrypt from 'bcryptjs'

const UserSchema = new Schema(
    {
        name:{
            type: String,
            trim: true,
            required: true
        },
        email:{
            type: String,
            trim: true,
            required: true,
            unique: true
        },
        password:{
            type: String,
            trim: true, 
            required: true
        },
        verifyOtp:{
            type: String,
            default: ''
        },
        verifyOtpExpireAt:{
            type: Number,
            default: 0
        },
        isAccountVerified:{
            type: Boolean,
            default: false
        },
        resetOtp:{
            type: String,
            default: ''
        },
        resetOtpExpireAt:{
            type: Number,
            default: 0
        }
    },
    {timestamps: true}
)

UserSchema.pre("save", async function(next){
    if(!this.isModified("password")) return next();

    try {
        const salt = await bcrypt.genSalt(10)
        this.password = await bcrypt.hash(this.password,salt)
        next()
    } catch (error) {
        next(error)
    }
})

UserSchema.methods.comparePassword = async function (entertedPassword) {
    return await bcrypt.compare(entertedPassword, this.password)
}

const User = mongoose.model("User",UserSchema)

export default User