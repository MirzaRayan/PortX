import { Router } from "express";
import { loginUser, logoutUser, registerUser, getUser } from "../controllers/user.controller.js";
import { verifyJwt }  from "../middlewares/auth.middlerware.js";

const router = Router();

router.route('/register').post(registerUser)
router.route('/login').post(loginUser)


//secured routes

router.route('/logout').post(verifyJwt ,logoutUser)
router.route('/getuser').get(verifyJwt , getUser)


export default router;