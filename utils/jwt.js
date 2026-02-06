import jwt from 'jsonwebtoken'

export const generateAccessToken = (user) => jwt.sign(user, process.env.JWT_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXP });
export const generateRefreshToken = (user) => jwt.sign(user, process.env.JWT_SECRET, { expiresIn: process.env.REFRESH_TOKEN_EXP });
