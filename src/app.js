import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

const app = express();

app.use(cors())
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));


//Importing Routes
import userRoutes from './routes/user.routes.js';
import portfolioRoutes from './routes/portfolio.routes.js';

app.use('/api/users',userRoutes)
app.use('/api/portfolio',portfolioRoutes)


export default app;