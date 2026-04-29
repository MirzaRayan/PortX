import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";


const DB_Connection = async () => {
    try {        
        const Connection_Instance = await mongoose.connect(`${process.env.MONGO_URL}/${DB_NAME}`)
        console.log('Connected to MongoDB successfully');
        
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
        throw error;
    }
}


export default DB_Connection;