import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js";
import { Brand } from "../models/brand.model.js";
import { Product } from "../models/product.model.js";
import{ getAmazonProductData,getAmazonReviews } from "../scrappers/amazon.scrapper.js";
import { getFlipkartProductData,getFlipkartReviews} from "../scrappers/flipkart.scrapper.js";
import {reviewAnalysis} from "../review-analysis/analysis.js"

const populateField = async (product_id) => {
  try {
      const product = await Product.findById(product_id);
      if (!product) { 
          console.error("Error: Product not found in database!");
          return null;
      }
      const amazonProductData = product.platformLinks.amazon ? await getAmazonProductData(product.platformLinks.amazon) : {};
      const flipkartProductData = product.platformLinks.flipkart ? await getFlipkartProductData(product.platformLinks.flipkart) : {};
      const amazonReviews= product.platformLinks.amazon? await getAmazonReviews(product.platformLinks.amazon) :{};
      const flipkartReviews= product.platformLinks.flipkart ? await getFlipkartReviews(product.platformLinks.flipkart):{}  ;

      
      // Getting image
      const imageLink = amazonProductData.image || flipkartProductData.image || "";

      // Getting price
      const bestPrice = Math.min( parseInt(amazonProductData.DiscountedPrice) || Infinity, parseInt(flipkartProductData.DiscountedPrice) || Infinity) || 0;
      
      // Getting specifications
      const specifications = amazonProductData.specifications || flipkartProductData.specifications || {};
      //Available On
      const availableOn = [];
      if (product.platformLinks.amazon) availableOn.push('Amazon');
      if (product.platformLinks.flipkart) availableOn.push('Flipkart');

      // Getting total reviews
      const totalReviews = (parseInt(amazonProductData.totalReviews) || 0) + (parseInt(flipkartProductData.totalReviews) || 0);

      // //summarizing reviews
      const reviews = [...(Array.isArray(amazonReviews) ? amazonReviews : []),...(Array.isArray(flipkartReviews) ? flipkartReviews : []),];
    
      const summary= await reviewAnalysis(reviews);

      if(!summary) {
          throw new ApiError(500, `Erorr while summarizing reviews ${summary.error}`);
      }

      // Update product
      const populateProduct = await Product.findByIdAndUpdate(product_id, {
          $set: {
              imageLink,
              prices: {
                  amazon: parseInt(amazonProductData.DiscountedPrice) || 0,
                  flipkart: parseInt(flipkartProductData.DiscountedPrice) || 0,
                  myntra: 0,
                  bestPrice
              },
              totalReviews: {
                  amazon: parseInt(amazonProductData.totalReviews) || 0,
                  flipkart: parseInt(flipkartProductData.totalReviews) || 0,
                  myntra: 0,
                  total: totalReviews
              },
              starRatings: {
                  amazon: parseFloat(amazonProductData.starRating) || 0,
                  flipkart: parseFloat(flipkartProductData.starRating) || 0,
                  myntra: 0
              },
              specifications,
              summary,
              availableOn
          }
      }, { new: true });

      if (!populateProduct) {
          console.error("Error: Product update failed!");
          return null;
      }

      await Brand.findByIdAndUpdate(product.brandId, {
          $addToSet: { products: populateProduct._id }
      }, { new: true });

      return populateProduct;
  } catch (error) {
      console.error("Error fetching product:", error);
      return null;
  }
};

const registerProduct= asyncHandler(async (req, res) => {
    const { name , description , category, platformLinks } = req.body;
    console.log("Product registration started");
    if (!name){
        throw new ApiError(400, "Product name is required");
    }

    if (!req.body.platformLinks || (!req.body.platformLinks.amazon && !req.body.platformLinks.flipkart && !req.body.platformLinks.myntra)) {
        throw new ApiError(400, "At least one platform link is required");
    }

    const product= await Product.create({
        name,
        description,
        platformLinks,
        category,
        brandId: req.brand._id
    });

    if(!product) {
        throw new ApiError(500, "Error registering the product");
    }
    const populatedProduct= await populateField(product._id);
    if(!populatedProduct) {
        throw new ApiError(500, "Error populating the product data");
    }
    return res
    .status(201)
    .json(new ApiResponse(201, populatedProduct, "Product registered successfully"));
});

const getAllProductsOfBrand = asyncHandler(async (req, res) => {
    const {page = 1,limit = 10,query = "",sortBy = "createdAt",sortType = "desc",} = req.query;
  
    const brandId = req.brand._id; // Logged-in brand's ID
  
    const products = await Product.aggregate([
      // Filter by brandId and optionally by text query
      {
        $match: {
          brandId: brandId,
          ...(query && {
            $or: [
              { name: { $regex: query, $options: "i" } },
              { description: { $regex: query, $options: "i" } },
              { category: { $regex: query, $options: "i" } },
            ],
          }),
        },
      },
      // Join brand details (optional, for brandName or logo)
      {
        $lookup: {
          from: "brands",
          localField: "brandId",
          foreignField: "_id",
          as: "brandDetails",
          pipeline: [
            {
              $project: {
                brandname: 1,
                brandLogo: 1,
                email: 1,
              },
            },
          ],
        },
      },
      {
        $addFields: {
          brandDetails: { $first: "$brandDetails" },
        },
      },
      // Select fields to return
      {
        $project: {
          name: 1,
          description: 1,
          imageLink: 1,
          category: 1,
          platformLinks: 1,
          availableOn: 1,
          prices: 1,
          totalReviews: 1,
          starRatings: 1,
          summary: 1,
          createdAt: 1,
          brandDetails: 1
        },
      },
      // Sort results
      {
        $sort: {
          [sortBy]: sortType === "asc" ? 1 : -1,
        },
      },
      // Pagination
      {
        $skip: (parseInt(page) - 1) * parseInt(limit),
      },
      {
        $limit: parseInt(limit),
      },
    ]);
  
  
  
    res
      .status(200)
      .json(new ApiResponse(200, products, "Fetched all products of the brand"));
});

const searchProducts = asyncHandler(async (req, res) => {
  const {
    query = "",              // search term
    category,                // optional filter
    page = 1,
    limit = 10,
    sortBy = "createdAt",
    sortType = "desc",
  } = req.query;

  const brandId = req.brand._id;

  const searchRegex = new RegExp(query, "i");

  const filter = {
    brandId,
    ...(query && { name: { $regex: searchRegex } }),
    ...(category && { category }),
  };

  const products = await Product.find(filter)
    .sort({ [sortBy]: sortType === "asc" ? 1 : -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .populate("brandId", "brandname brandLogo");

  const total = await Product.countDocuments(filter);

  if (!products.length) {
    throw new ApiError(404, "No products found matching your search");
  }

  return res.status(200).json(
    new ApiResponse(200, {
      total,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      products,
    }, "Products fetched successfully")
  );
});

const updateProductDetails = asyncHandler(async (req, res) => {
  const brandId = req.brand._id;
  const { productId } = req.params;
  const { name, category, platformLinks } = req.body;

  // Check if nothing was passed to update
  if (!name && !category && !platformLinks) {
    throw new ApiError(400, "No fields provided to update");
  }

  const updateData = {};
  if (name) updateData.name = name;
  if (category) updateData.category = category;
  if (platformLinks) updateData.platformLinks = platformLinks;

  const updatedProduct = await Product.findOneAndUpdate(
    { _id: productId, brandId },
    { $set: updateData },
    { new: true }
  );

  if (!updatedProduct) {
    throw new ApiError(404, "Product not found or unauthorized");
  }

  // If platformLinks were updated, populate and return the populated product
  if (platformLinks) {
    const populatedProduct = await populateField(productId);
    return res.status(200).json(
      new ApiResponse(200, populatedProduct, "Product updated and populated successfully")
    );
  }

  // Otherwise, return the updated product
  return res.status(200).json(
    new ApiResponse(200, updatedProduct, "Product updated successfully")
  );
});

const getProductById = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  // Validate productId
  if (!productId) {
    throw new ApiError(400, "Product ID is required");
  }

  // Fetch product and populate brand reference
  const product = await Product.findById(productId).populate("brandId", "brandname email brandLogo");

  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  return res.status(200).json(
    new ApiResponse(200, product, "Product fetched successfully")
  );
});

const repopulateProductData = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  if (!productId) {
    throw new ApiError(400, "Product ID is required");
  }

  // Find the product to verify existence and ownership
  const product = await Product.findById(productId);

  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  // Call your AI/scraping function to repopulate fields based on platformLinks
  const updatedProduct = await populateField(productId);

  if (!updatedProduct) {
    throw new ApiError(500, "Failed to repopulate product data");
  }

  return res.status(200).json(
    new ApiResponse(200, updatedProduct, "Product data repopulated successfully")
  );
})

const deleteProduct = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  if (!productId) {
    throw new ApiError(400, "Product ID is required");
  }

  // Find the product
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, "Product not found");
  }
  
  // Delete product
  await Product.findByIdAndDelete(productId);

  // Remove product reference from brand document
  await Brand.findByIdAndUpdate(req.brand._id, {
    $pull: { products: productId },
  });

  return res.status(200).json(
    new ApiResponse(200, null, "Product deleted successfully")
  );
});
const getAnalyticsForProduct = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  if (!productId) {
    throw new ApiError(400, "Product ID is required");
  }

  const product = await Product.findById(productId).lean();

  if (!product) {
    throw new ApiError(404, "Product not found");
  }
  
  // Extract and format analytics
  const analytics = {
    productName: product.name,
    category: product.category,
    platformLinks: product.platformLinks,
    availableOn: product.availableOn,
    starRatings: product.starRatings,
    totalReviews: product.totalReviews,
    prices: product.prices,
    bestPrice: product.prices?.bestPrice || 0,
    summary: product.summary,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };

  return res.status(200).json(
    new ApiResponse(200, analytics, "Product analytics fetched successfully")
  );
});

export { registerProduct,getAllProductsOfBrand,updateProductDetails,getProductById,searchProducts,repopulateProductData,deleteProduct,getAnalyticsForProduct};