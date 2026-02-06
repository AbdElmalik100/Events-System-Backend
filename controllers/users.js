import passport from "passport"
import OTP from "../models/otp.js"
import Users from "../models/users.js"
import { generateAccessToken, generateRefreshToken } from "../utils/jwt.js"
import { otpChecker, sendOtp } from "../utils/send-otp.js"
import { serializeError } from "../utils/serializer-error.js"
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

export const me = async (req, res) => {
    const user = req.user
    try {
        const userData = await Users.findOne({ email: user.email }, { password: false })
        if (!userData) return res.status(404).json({ error: "User not found" })
        return res.status(200).json(userData)
    } catch (error) {
        return res.status(500).json(serializeError(error))
    }
}

export const updateUser = async (req, res) => {
    const { id } = req.params
    const data = req.body
    try {
        const user = await Users.findByIdAndUpdate(id, data, { new: true })
        if (!user) return res.status(404).json({ error: "User not found" })
        return res.status(200).json(user)
    } catch (error) {
        return res.status(400).json(serializeError(error))
    }
}


export const signInEmailAndPassword = async (res, req) => {
    const data = req.body
    try {
        const user = await Users.findOne({ email: data.email })
        if (!user || !user.password) return res.status(401).json({ error: "Invalid credentials" });
        const matchPassword = bcrypt.compare(data.password, user.password)
        if (!matchPassword) return res.status(401).json({ error: "Invalid credentials" });

        const accessToken = generateAccessToken(user.toObject())
        const refreshToken = generateRefreshToken(user.toObject())

        return res
            .cookie('access_token', accessToken, { httpOnly: true, sameSite: 'lax', secure: false, maxAge: eval(process.env.ACCESS_TOKEN_EXP_MS) })
            .cookie('refresh_token', refreshToken, { httpOnly: true, sameSite: 'lax', secure: false, maxAge: eval(process.env.REFRESH_TOKEN_EXP_MS) })
            .status(200).json({
                refresh_token: refreshToken,
                access_token: accessToken,
                user
            })
    } catch (error) {
        return res.status(400).json(serializeError(error))
    }
}

export const sendEmailVerificationOTP = async (req, res) => {
    const data = req.body
    try {
        await sendOtp(data)
        return res.status(200).json(data)
    } catch (error) {
        return res.status(400).json(serializeError(error))
    }
}

export const verifyEmail = async (req, res) => {
    const data = req.body
    try {
        await otpChecker(data, OTP, res, 'verify_email')
        const user = await Users.updateOne({ email: data.email }, { email_verified: true })
        await OTP.deleteMany({ email: data.email })

        return res.status(200).json(user)
    } catch (error) {
        return res.status(400).json(serializeError(error))
    }
}

export const signInEmailOTP = async (req, res) => {
    const data = req.body
    try {

        await otpChecker(data, OTP, res, 'sign-in')
        let user = await Users.findOne({ email: data.email }, { password: false })
        if (!user) user = await Users.create({ email: data.email })

        const accessToken = generateAccessToken(user.toObject())
        const refreshToken = generateRefreshToken(user.toObject())

        await OTP.deleteMany({ email: data.email });
        return res
            .cookie('access_token', accessToken, { httpOnly: true, sameSite: 'lax', secure: false, maxAge: eval(process.env.ACCESS_TOKEN_EXP_MS) })
            .cookie('refresh_token', refreshToken, { httpOnly: true, sameSite: 'lax', secure: false, maxAge: eval(process.env.REFRESH_TOKEN_EXP_MS) })
            .status(200).json({
                refresh_token: refreshToken,
                access_token: accessToken,
                user
            })
    } catch (error) {
        return res.status(400).json(serializeError(error))
    }
}

export const resetPassword = async (req, res) => {
    const data = req.body
    try {
        await otpChecker(data, OTP, res, 'reset_password')

        const hashedPassword = bcrypt.hash(data.new_password, 12)
        const user = await Users.updateOne({ email: data.email }, { password: hashedPassword })

        await OTP.deleteMany({ email: data.email })
        return res.status(200).json(user)
    } catch (error) {
        return res.status(400).json(serializeError(error))
    }
}

export const signOut = async (req, res) => {
    try {
        req.user = null
        res
            .clearCookie("access_token")
            .clearCookie("refresh_token")
            .status(204).json({ message: "You've successfully signed out" })
    } catch (error) {
        return res.status(400).json(serializeError(error))
    }
}

export const refreshToken = async (req, res) => {
    const refreshToken = req.cookies?.refresh_token
    try {
        if (!refreshToken) return res.status(403).json({ error: "There in no refresh token" })
        jwt.verify(refreshToken, process.env.JWT_SECRET, (error, payload) => {
            if (error) return res.status(403).json({ error: "Invalid refresh token" })

            const { iat, exp, ...user } = payload
            const newAccessToken = generateAccessToken(user)

            return res
                .cookie('access_token', newAccessToken, {
                    httpOnly: true,
                    sameSite: 'lax',
                    secure: false,
                    maxAge: eval(process.env.ACCESS_TOKEN_EXP_MS)
                })
                .status(200)
                .json({
                    access_token: newAccessToken,
                    refresh_token: refreshToken,
                    user
                })
        })
    } catch (error) {
        return res.status(400).json(serializeError(error))
    }
}


export const googleOneTapAuthentication = async (req, res) => {
    try {
        const accessToken = generateAccessToken(req.user.toObject());
        const refreshToken = generateRefreshToken(req.user.toObject())        
        res
            .cookie('refresh_token', refreshToken, {
                httpOnly: true,
                sameSite: 'lax',
                secure: false,
                maxAge: eval(process.env.REFRESH_TOKEN_EXP_MS)
            })
            .cookie("access_token", accessToken, {
                httpOnly: true,
                secure: false, // true in production
                sameSite: "lax",
                maxAge: eval(process.env.ACCESS_TOKEN_EXP_MS)
            })
            .status(200).json({
                access_token: accessToken,
                refresh_token: refreshToken,
                user: req.user
            })
    } catch (error) {
        return res.status(400).json(error)
    }
}

export const socialAuthentication = async (req, res) => {
    try {
        const accessToken = generateAccessToken(req.user.toObject());
        const refreshToken = generateRefreshToken(req.user.toObject())

        res
            .cookie('refresh_token', refreshToken, {
                httpOnly: true,
                sameSite: 'lax',
                secure: false,
                maxAge: eval(process.env.REFRESH_TOKEN_EXP_MS)
            })
            .cookie("access_token", accessToken, {
                httpOnly: true,
                secure: false, // true in production
                sameSite: "lax",
                maxAge: eval(process.env.ACCESS_TOKEN_EXP_MS)
            })
            // .redirect('http://localhost:3000/')
            .send(`
            <html>
                <body>
                <script>
                    window.opener.postMessage(
                    { type: "oauth-success" },
                    "http://localhost:3000"
                    );
                    window.close();
                </script>
                </body>
            </html>
        `);
    } catch (error) {
        return res.status(400).json(error)
    }
}