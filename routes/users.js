import express from "express";
import { googleOneTapAuthentication, me, refreshToken, resetPassword, sendEmailVerificationOTP, signInEmailAndPassword, signInEmailOTP, signOut, socialAuthentication, updateUser } from "../controllers/users.js";
import { authenticateMiddleWare } from "../middlewares/auth.js";
import passport from "passport";

const usersRouter = express.Router()



usersRouter.route('/me')
    .get(authenticateMiddleWare, me)

usersRouter.route('/sign-in/email-and-password')
    .post(signInEmailAndPassword)

usersRouter.route('/email-otp/send-verification-otp')
    .post(sendEmailVerificationOTP)

usersRouter.route('/verify-email')
    .post(sendEmailVerificationOTP)
usersRouter.route('/sign-in/email-otp')
    .post(signInEmailOTP)
usersRouter.route('/password/reset')
    .post(resetPassword)

usersRouter.route('/sign-out')
    .post(signOut)

usersRouter.route('/refresh-token')
    .post(refreshToken)


usersRouter.route('/user/:id')
    .patch(updateUser)


// Start Google OAuth
usersRouter.route("/google")
    .get(passport.authenticate("google", {
        scope: ["profile", "email"],
        session: false
    }))

usersRouter.route("/one-tap/callback")
    .post(passport.authenticate("google-one-tap", {
        failureRedirect: "http://localhost:3000/login",
        session: false
    }), googleOneTapAuthentication);

// Google callback
usersRouter.route("/google/callback")
    .get(passport.authenticate("google", {
        failureRedirect: "http://localhost:3000/login",
        session: false
    }), socialAuthentication)

// Github callback
usersRouter.route("/github")
    .get(passport.authenticate("github", {
        scope: ['user:email'],
        session: false
    }))
usersRouter.route("/github/callback")
    .get(passport.authenticate("github", {
        failureRedirect: "http://localhost:3000/login",
        session: false
    }), socialAuthentication)


// usersRouter.route('/sign-in/magic-link')
//     .post()
// usersRouter.route('/magic-link/verify')
//     .get()


export default usersRouter