// config/passport.js
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as GitHubStrategy } from 'passport-github2'
import { GoogleOneTapStrategy } from 'passport-google-one-tap'
import Users from "../models/users.js";

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: "/api/auth/google/callback",
        },
        async (accessToken, refreshToken, profile, done) => {

            try {
                const email = profile.emails?.[0]?.value;
                let user = await Users.findOne({ email });

                if (!user) {
                    user = await Users.create({
                        provider_id: profile.id,
                        provider: profile.provider,
                        email,
                        first_name: profile.name.givenName,
                        last_name: profile.name.familyName,
                        image: profile.photos?.[0]?.value,
                        email_verified: profile.emails?.[0]?.verified
                    });
                }

                done(null, user);
            } catch (err) {
                done(err, null);
            }
        }
    )
);

passport.use(
    new GitHubStrategy(
        {
            clientID: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            callbackURL: "/api/auth/github/callback",
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                const response = await fetch(
                    "https://api.github.com/user/emails",
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                            Accept: "application/vnd.github+json",
                        },
                    }
                );
                const emails = await response.json()
                const primaryEmail = emails.find(e => e.primary);
                let user = await Users.findOne({ email: primaryEmail.email });
                if (!user) {
                    user = await Users.create({
                        provider_id: profile.id,
                        provider: profile.provider,
                        email: primaryEmail.email,
                        first_name: profile.displayName,
                        last_name: profile.displayName,
                        image: profile.photos?.[0]?.value,
                        email_verified: primaryEmail.verified
                    });
                }

                done(null, user);
            } catch (err) {
                done(err, null);
            }
        }
    )
);

passport.use(
    new GoogleOneTapStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID, // your google client ID
            clientSecret: process.env.GOOGLE_CLIENT_SECRET, // your google client secret
            verifyCsrfToken: false, // whether to validate the csrf token or not
        },
        async function (profile, done) {
            try {
                const email = profile.emails?.[0]?.value;
                let user = await Users.findOne({ email });

                if (!user) {
                    user = await Users.create({
                        provider_id: profile.id,
                        provider: profile.provider,
                        email,
                        first_name: profile.name.givenName,
                        last_name: profile.name.familyName,
                        image: profile.photos?.[0]?.value,
                        email_verified: profile.emails?.[0]?.verified
                    });
                }
                done(null, user);
            } catch (error) {
                done(null, error);
            }
        }
    )
);

export default passport;
