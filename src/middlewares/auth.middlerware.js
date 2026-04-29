import jwt from "jsonwebtoken";
import { User } from "../models/user.models.js";

export const verifyJwt = async (req, res, next) => {
    try {
        const token = req.cookies?.accessToken;

        if (!token) {
            return res.status(401).send("Unauthorized request");
        }

        const decodedToken = jwt.verify(
            token,
            process.env.ACCESS_TOKEN_SECRET
        );

        const user = await User.findById(decodedToken._id).select("-password");

        if (!user) {
            return res.status(401).send("Invalid access token");
        }

        req.user = user;

        next();
    } catch (error) {
        console.log(error);
        return res.status(500).send("Invalid or expired token");
    }
};