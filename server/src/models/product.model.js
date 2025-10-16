import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    brandId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Brand',
        required: true
    },
    name: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    imageLink: {
        type: String
    },
    category: {
        type: String,
        enum: [
            'Electronics', 'Clothing', 'Home & Kitchen', 'Beauty & Personal Care',
            'Sports and Outdoors', 'Toys and Games', 'Books', 'Other'
        ],
        required: true
    },
    specifications: {
        type: Object // Store key-value pairs of specifications
    },
    platformLinks: {
        amazon: { type: String },
        flipkart: { type: String }
    },
    availableOn: [{ 
        type: String,
        enum: ['Amazon', 'Flipkart']
    }], // Platforms the product is available on
    prices:{
        amazon: {type: Number, default: 0},
        flipkart: {type: Number, default: 0},
        bestPrice: { type: Number, default: 0 } // Best price across all platforms
    },
    totalReviews: {
        amazon: { type: Number, default: 0 },
        flipkart: { type: Number, default: 0 },
        total: { type: Number, default: 0 }
    },
    starRatings: {
        amazon: {
            type: Number,
            default: 0
        },
        flipkart: {
            type: Number,
            default: 0
        }
    },
    summary: { type: String, default: "Customer reviews are being processed..." },
},
{ timestamps: true });

export const Product = mongoose.model("Product", productSchema);
