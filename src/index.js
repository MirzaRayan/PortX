import dotenv from "dotenv";
dotenv.config({ path: '../.env' });

import DB_Connection from "./db/index.js";
import app from "./app.js";


DB_Connection()
.then(() => {
    app.listen(process.env.PORT, () => {
        console.log(`Server is running on port ${process.env.PORT}`);
    })
})
.catch((error) => {
    console.error('MONGO_DB connection error:', error);
    throw error;
})