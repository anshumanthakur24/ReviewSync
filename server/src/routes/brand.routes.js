import { Router } from "express";
import {registerUserWithEmail,getProfileData,updateBrandLogo,refreshAccessToken,getCurrentUser,logoutUser,loginWithEmail,updateProfileDetails,changePassword,deleteAccount} from "../controllers/brand.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import {upload} from "../middleware/multer.middleware.js"

const router = Router();

// Manual registration route
router.post("/register", registerUserWithEmail);

router.post("/login", loginWithEmail);

router.route("/refresh-token").post(refreshAccessToken)
router.route("/get-profile").get(verifyJWT, getProfileData).delete(verifyJWT, deleteAccount);
router.route("/current-user").get(verifyJWT,getCurrentUser);

router.route("/logout").post(verifyJWT, logoutUser);



router.route("/update-profile").patch(verifyJWT, updateProfileDetails);
router.route("/change-password").post(verifyJWT, changePassword);
router.route("/update-logo").patch(verifyJWT, upload.single("logo"), updateBrandLogo)


export default router;
