import jwt from 'jsonwebtoken'

export const authenticateMiddleWare = (req, res, next) => {
    try {
        const token = req.cookies?.access_token

        if (!token) return res.status(401).json({ error: "Your are unauthorized" })

        jwt.verify(token, process.env.JWT_SECRET, (error, user) => {
            if (error) return res.status(403).json({ error: "Invalid token" })
            req.user = user
            next()
        })
    } catch (error) {
        return res.status(500).json(error)
    }
}