import { Router } from "express";
import { addAsset, deleteAssets, getAsset, summaryAssets, updateAssets, getAllCoins  } from "../controllers/portfolio.controller.js";
import { verifyJwt } from "../middlewares/auth.middlerware.js";
const router = Router();


router.route('/getAllCoins').get(getAllCoins)


// protected routes
router.route('/addAssets').post( verifyJwt,addAsset )
router.route('/getAssets').get( verifyJwt,getAsset)
router.route('/updateAssets/:id').put( verifyJwt,updateAssets)
router.route('/deleteAssets/:id').delete( verifyJwt,deleteAssets)
router.route('/summaryAssets').get( verifyJwt,summaryAssets)

export default router;
