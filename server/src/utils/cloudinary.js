import {v2 as cloudinary} from "cloudinary"
import fs from "fs"


cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET 
});

const uploadOnCloudinary = async (localFilePath) => {
    try {
        if (!localFilePath) return null
        //upload the file on cloudinary
        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto"
        })
        // file has been uploaded successfull
        //console.log("file is uploaded on cloudinary ", response.url);
        fs.unlinkSync(localFilePath)
        return response;

    } catch (error) {
        fs.unlinkSync(localFilePath) // remove the locally saved temporary file as the upload operation got failed
        return null;
    }
}

const deleteFromCloudinary = async (cloudinaryUrl) => {
    try {
        if (!cloudinaryUrl) return null;

        // Extract the public ID (removes everything before "/upload/" and file extension)
        const matches = cloudinaryUrl.match(/\/upload\/(?:v\d+\/)?([^/.]+)/);
        if (!matches || matches.length < 2) {
            console.error("Invalid Cloudinary URL:", cloudinaryUrl);
            return null;
        }

        const publicId = matches[1]; // Extracted public ID
        console.log("Extracted Public ID:", publicId);

        // Delete the file from Cloudinary
        const response = await cloudinary.uploader.destroy(publicId, { resource_type: "image" });

        if (response.result !== "ok" && response.result !== "not found") {
            console.error("Failed to delete file from Cloudinary:", response);
            return null;
        }

        console.log("Successfully deleted from Cloudinary:", response);
        return response;
    } catch (error) {
        console.error("Error while deleting file from Cloudinary:", error.message);
        return null;
    }
};
 export {uploadOnCloudinary, deleteFromCloudinary};