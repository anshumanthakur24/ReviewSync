import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js";
import {uploadOnCloudinary,deleteFromCloudinary} from "../utils/cloudinary.js"
import { Brand } from "../models/brand.model.js";
import jwt from "jsonwebtoken";

const generateAccessAndRefreshTokens = async (brand) => {
    try {
        const accessToken = brand.generateAccessToken();
        const refreshToken = brand.generateRefreshToken();

        brand.refreshToken = refreshToken;
        await brand.save({ validateBeforeSave: false });

        return { accessToken, refreshToken };
    } catch (error) {
        throw new ApiError(500, "Error generating access and refresh tokens");
    }
};

const registerUserWithEmail = asyncHandler(async (req, res) => {
    const { brandname, email, password } = req.body;

    if (!brandname || !email || !password) {
        throw new ApiError(400, "Brandname, email, and password are required");
    }

    const existingBrand = await Brand.findOne({
        $or: [{ brandname }, { email }],
    });

    if (existingBrand) {
        throw new ApiError(400, "Brand already exists");
    }

    const brand = await Brand.create({
        brandname,
        email,
        password,
    });

    const createdBrand = await Brand.findById(brand._id).select(
        "-password -refreshToken"
    )
    if (!createdBrand) {
        throw new ApiError(500, "Error registering the brand");
    }

    return res.status(201).json(new ApiResponse(201, createdBrand, "Brand registered successfully"));
});

const loginWithEmail = asyncHandler(async (req, res) => {
    const { email, brandname, password } = req.body;

    if (!(brandname || email) || !password) {
        throw new ApiError(400, "Brandname/email and password are required");
    }

    const brand = await Brand.findOne({ $or: [{ brandname }, { email }] });

    if (!brand || !(await brand.isPasswordCorrect(password))) {
        throw new ApiError(401, "Invalid credentials");
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(brand);

    const loggedInBrand = await Brand.findById(brand._id).select("-password -refreshToken");

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Strict",
    };

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(new ApiResponse(200, { brand: loggedInBrand, accessToken }, "User logged in successfully"));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if (!incomingRefreshToken) {
        throw new ApiError(401, "unauthorized request")
    }

    try {
        const decodedToken = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )
    
        const brand = await Brand.findById(decodedToken?._id)
    
        if (!brand) {
            throw new ApiError(401, "Invalid refresh token")
        }
    
        if (incomingRefreshToken !== brand?.refreshToken) {
            throw new ApiError(401, "Refresh token is expired or used")
            
        }
    
        const options = {
            httpOnly: true,
            secure: true
        }
    
        const {accessToken, newRefreshToken} = await generateAccessAndRefreshTokens(brand)
    
        return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", newRefreshToken, options)
        .json(
            new ApiResponse(
                200, 
                {accessToken, refreshToken: newRefreshToken},
                "Access token refreshed"
            )
        )
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid refresh token")
    }
})

const getCurrentUser = asyncHandler(async(req, res) => {
    return res
    .status(200)
    .json(new ApiResponse(
        200,
        req.brand,
        "User fetched successfully"
    ))
})

const logoutUser = asyncHandler(async(req, res) => {
    await Brand.findByIdAndUpdate(
        req.brand._id,
        {
            $unset: {
                refreshToken: 1 // this removes the field from document
            }
        },
        {
            new: true
        }
    )

    const options = {
        httpOnly: true,
        secure: true
    }

    return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged Out"))
})

//profile manipulation functions
const getProfileData = asyncHandler(async (req, res) => {
    
        const profile = await Brand.findById(req.brand._id).select(
            "-password -refreshToken -__v -createdAt -updatedAt -products")

        if(!profile) {
            throw new ApiError(404, "Brand not found")
        }
    
        return res
        .status(200)
        .json(
            new ApiResponse(200, profile, "Brand profile fetched successfully")
        )
});

const updateProfileDetails= asyncHandler(async (req, res) => {
    const { brandname, description, phoneNumber } = req.body;

    const updateFields = {};
    if (brandname) updateFields.brandname = brandname;
    if (description) updateFields.description = description;
    if (phoneNumber) updateFields.phoneNumber = phoneNumber;

    
    if (Object.keys(updateFields).length === 0) {
        throw new ApiError(400, "At least one field is required to update");
    }

    const brand = await Brand.findByIdAndUpdate(
        req.brand?._id,
        {
            $set: {
                brandname,
                description,
                phoneNumber
            }
        },
        {new: true}
        
    ).select("-password -refreshToken")
    return res
    .status(200)
    .json(new ApiResponse(200, brand, "Profile details updated successfully"))
});

const updateBrandLogo=asyncHandler(async(req,res)=>{
        const logoLocalPath = req.file?.path
    
        if (!logoLocalPath) {
            throw new ApiError(400, "Avatar file is missing")
        }
    
        //TODO: delete old image - assignment
    
        const logo = await uploadOnCloudinary(logoLocalPath)
    
        if (!logo.url) {
            throw new ApiError(400, "Error while uploading logo")
            
        }
    
        const brand = await Brand.findByIdAndUpdate(
            req.brand?._id,
            {
                $set:{
                    brandLogo: logo.url
                }
            },
            {new: true}
        ).select("-password -refreshToken")
    
        return res
        .status(200)
        .json(
            new ApiResponse(200, brand, "Avatar image updated successfully")
        )
    
});
const changePassword = asyncHandler(async (req, res) => {
    const {oldPassword, newPassword} = req.body
    const brand = await Brand.findById(req.brand?._id)
    const isPasswordCorrect = await brand.isPasswordCorrect(oldPassword)

    if (!isPasswordCorrect) {
        throw new ApiError(400, "Invalid old password")
    }

    brand.password = newPassword
    await brand.save({validateBeforeSave: false})

    return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password changed successfully"))
});

const deleteAccount = asyncHandler(async (req, res) => {
    const brand= await Brand.findById( req.brand._id);
    if (!brand) {
        throw new ApiError(404, "Brand not found")
    }

    if (brand.brandLogo) {
        await deleteFromCloudinary(brand.brandLogo);
    }

    // Delete the brand from the database
    await Brand.findByIdAndDelete(req.brand._id);

    return res.status(200).json(new ApiResponse(200, null, "Account deleted successfully"));
});



export { registerUserWithEmail,loginWithEmail, refreshAccessToken, getCurrentUser,getProfileData, updateProfileDetails, updateBrandLogo, changePassword, logoutUser,deleteAccount};