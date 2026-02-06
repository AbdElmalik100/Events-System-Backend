import mongoose from "mongoose";

const mongoUrl = process.env.MONGO_URL;

export const connectMongoose = () => {
    mongoose.connect(mongoUrl)
        .then(() => {
            console.log("MongoDB is connected");
        }).catch(error => {
            console.log("MongoDB connection error: ", error);
        })
}
