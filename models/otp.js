import mongoose from "mongoose";

const otpSchema = new mongoose.Schema({
    email: {
        type: String
    },
    code: {
        type: String
    },
    type: {
        type: String,
        enum: ["verify_email", "sign-in", "reset_password"]
    },
    expiresAt: {
        type: Date
    },
});

const OTP = mongoose.model("OTP", otpSchema);
export default OTP