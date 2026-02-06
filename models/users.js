import mongoose from "mongoose";

const usersSchema = new mongoose.Schema({
    first_name: {
        type: String,
    },
    last_name: {
        type: String
    },
    email: {
        type: String,
        unique: true,
        sparse: true,
        required: true
    },
    image: {
        type: String
    },
    password: {
        type: String
    },
    provider: {
        type: String,
        enum: ["local", "google", 'github'],
        default: "local"
    },
    provider_id: {
        type: String
    },
    email_verified: {
        type: Boolean,
        default: false
    },
});


const Users = mongoose.model("Users", usersSchema);
export default Users