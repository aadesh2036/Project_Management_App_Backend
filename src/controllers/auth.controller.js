import {User} from "../models/user.models.js"
import {ApiResponse} from "../utils/api-response.js"
import {ApiError} from "../utils/api-error.js"
import { asyncHandler } from "../utils/async-handler.js"
import {emailVerificationMailGenContent, sendEmail} from "../utils/mail.js"

const generateAccessAndRefreshToken = async (userId) => {
    try{
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken
        await user.save({validateBeforeSave: false})

        return {accessToken, refreshToken}
    }catch(error){
        throw new ApiError(
            500,
            "something went wrong while generating tokens "
        )
    }
}

const registerUser = asyncHandler( async (req, res) =>{
    const {email, username, password, role} = req.body

    if(!email || !username || !password){
        throw new ApiError(400, "email, username and password are required")
    }

    const existedUser = await User.findOne({
        $or: [{username}, {email}]
    })

    if(existedUser){
        throw new ApiError(409, "User with the username or email already exists")
    }

    const user = await User.create({
        email,
        username,
        password,
        role,
        isEmailVerified: false,
    })

    const {unHashedToken, hashedToken, tokenExpiry} =user.generateTemporaryToken()

    user.emailVerificationToken = hashedToken
    user.emailVerificationExpiry = tokenExpiry

    await user.save({validateBeforeSave:false})

    await sendEmail(
        {
            email: user?.email,
            subject: "Please verify your email",
            mailGenContent: emailVerificationMailGenContent(user.username,
                `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`
            )
        }
    )

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
    )

    if(!createdUser){
        throw new ApiError(500,
            "Something went wrong while registering the user"
        )
    }

    return res
        .status(201)
        .json(
            new ApiResponse(
                200,
                {user: createdUser},
                "User registerd successfully and verification email has been sent on your email"
            )
        )
})

const login = asyncHandler(async (req, res) => {
    const {email, password, username} = req.body

    if(!email){
        throw new ApiError(400, "email is required")
    }
    const user = await User.findOne({email})

    if(!user){
        throw new ApiError(400, "User does not exits")
    }

    const isPasswordValid = await user.isPasswordCorrect(password)
    if(!isPasswordValid){
        throw new ApiError(400, "Invalid Credentials")
    }

    const {accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id)

    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
    )

    const options = {
        httpOnly: true,
        secure: false //only for localhost... production will be on https
    }

    return res 
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,
                {
                    user : loggedInUser,
                    accessToken,
                    refreshToken
                },
                "User logged in successfully"
            )
        )
})

const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                refreshToken: ""
            }
        },
        {
            new: true
        }
    )
    const options = {
        httpOnly: true,
        secure: true 
    }
    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new ApiResponse(
            200,
            "User logged out"
        ))
})

export {registerUser, login, logoutUser}