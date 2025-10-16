import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import {upload} from "../middleware/multer.middleware.js"
import {registerProduct,getAllProductsOfBrand,updateProductDetails,getProductById,searchProducts,repopulateProductData,deleteProduct,getAnalyticsForProduct} from "../controllers/product.controller.js"

const router = Router();

router.use(verifyJWT); 

router.post("/register", registerProduct);

router.get("/brand", getAllProductsOfBrand);

router.patch("/:productId", updateProductDetails);

router.get("/search", searchProducts);

router.get("/:productId", getProductById);

router.put("/repopulate/:productId", repopulateProductData);

router.delete("/:productId", deleteProduct);

router.get("/:productId/analytics", getAnalyticsForProduct);

export default router;