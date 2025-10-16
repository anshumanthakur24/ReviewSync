import mongoose, { Schema } from "mongoose";
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
const brandSchema = new mongoose.Schema(
    {
        // Username (for email-password users, optional for Google users)
        brandname: {
            type: String,
            unique: true,  // Ensures no duplicate usernames
            sparse: true,  // Allows null values without triggering uniqueness error
            trim: true,    // Removes whitespace from the beginning & end
        },

        // Email (required for all users)
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            trim: true,
            lowercase: true,  // Ensures consistent email format
        },

        // Password (only for email-password users)
        password: {
            type: String,  // Excludes password by default from queries
        },

        // Profile Picture (optional)
        brandLogo: {
            type: String,
            default: "https://res.cloudinary.com/dqb12zd6w/image/upload/v1744276321/d5bqa0nh0z8cio4n86ml.jpg",  // Avoids undefined errors
        },
        refreshToken: {
            type: String,
            default: null,
        },
        products: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product"
        }],
        description: {
            type: String,
            default: "",
        },
        phoneNumber: {
            type: String,
            unique: true,
            sparse: true,
            validate: {
              validator: function (v) {
                return /^\+?[1-9]\d{1,14}$/.test(v)
              },
              message: props => `${props.value} is not a valid phone number!`,
            },
          }
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

brandSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

// ✅ Check if password is correct
brandSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password);
};

// 🔑 Generate Access Token (for API access)
brandSchema.methods.generateAccessToken = function () {
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            brandname: this.brandname,
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "15m",
        }
    );
};

// 🔄 Generate Refresh Token (for long-term authentication)
brandSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        {
            _id: this._id,
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY || "7d",
        }
    );
};

export const Brand = mongoose.model("Brand", brandSchema);


