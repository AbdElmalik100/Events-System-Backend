import express from 'express';
import cors from 'cors';
import 'dotenv/config'
import { connectMongoose } from './db/mongoose.js';
import usersRouter from './routes/users.js';
import cookieParser from 'cookie-parser'
import passport from 'passport';
import './services/passport.js'

const port = process.env.PORT || 5000;

const app = express();


app.set("trust proxy", true)
app.use(cors({
    origin: ['http://localhost:3000'],
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());


connectMongoose()


app.get('/', (req, res) => {
    // res.cookie('hamood', 'hamod habibe hamod', {
    //     httpOnly: true, // not accessible with document.cookie, only accessible on the web server, but its exists on browser you can see it
    //     secure: true, // for https only with secure, make it in production not in development as you work on localhost (http)
    //     sameSite: 'none',
    //     maxAge: 60 * 60 * 60
    // })
    // res.cookie("strictCookie", "strictValue", { httpOnly: true, sameSite: "strict" });

    // // Lax cookie (default, sent with same-site + top-level cross-site GET)
    // res.cookie("laxCookie", "laxValue", { httpOnly: true, sameSite: "lax" });

    // // None cookie (cross-site, requires secure)
    // res.cookie("noneCookie", "noneValue", { httpOnly: true, sameSite: "none", secure: true });
    return res.status(200).json({
        message: "Welcome to Events System Backend"
    });
});


app.use("/api/auth", usersRouter)



app.listen(port, () => {
    console.log(`Server is running on port: ${port}`);
});