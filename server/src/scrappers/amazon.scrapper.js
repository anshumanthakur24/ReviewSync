//product- https://console.apify.com/actors/VW5vb9LnaNwRSqdLS/input?addFromActorId=BG3WDrGdteHgZgbPKcv
//reviews- https://console.apify.com/actors/R8WeJwLuzLZ6g4Bkk/input?addFromActorId=R8WeJwLuzLZ6g4Bkk

import { ApifyClient } from 'apify-client';

// Initialize the ApifyClient with API token
const client = new ApifyClient({
    token: process.env.APIFY_API_TOKEN,
});

const extractProductData=async(product) =>{
    if (!product) {
        console.error("Error: Product data is undefined!");
        return {};
    }
    return {
        name: product?.productName || "N/A",
        image: product?.productImage || "No image available",
        specifications: product?.productInformation || {},
        Realprice: product?.MRP.replace(/,/g, '') || 0,
        DiscountedPrice: product?.price.replace(/,/g, '') || 0,
        totalReviews: product?.review ? parseInt(product.review.split(" ")[0].replace(/,/g, '')) || 0 : 0,
        starRating: product?.star ? parseFloat(product.star.split(" ")[0].replace(/,/g, '')) || 0 : 0
    };
  }

const getAmazonProductData =async(url, maxItems = 100)=> {
    try {
        // Prepare Actor input

        const input = {
            "start_urls": [
                {
                    "url": url,
                }
            ]
        };

        // Run the Actor and wait for it to finish
        const run = await client.actor("VW5vb9LnaNwRSqdLS").call(input);

        // Fetch and return results from the run's dataset
        const { items } = await client.dataset(run.defaultDatasetId).listItems();

        const product=extractProductData(items[0]);

        return product;
    } catch (error) {
        console.error('Error during scraping:', error);
        throw error;
    }
}

const getAmazonReviews = async (productUrl,maxReviews = 100,sort = "helpful",filterByRatings = ["allStars"],proxyCountry = "AUTO_SELECT_PROXY_COUNTRY") =>{
    const input = {
      productUrls: [{ url: productUrl }],
      maxReviews,
      reviewMediaTypes: [],
      sort,
      includeGdprSensitive: false,
      filterByRatings,
      reviewsUseProductVariantFilter: false,
      reviewsEnqueueProductVariants: false,
      proxyCountry,
      scrapeProductDetails: false,
      reviewsAlwaysSaveCategoryData: false,
      scrapeQuickProductReviews: true,
      deduplicateRedirectedAsins: true
    };
        const run = await client.actor("R8WeJwLuzLZ6g4Bkk").call(input);
        const { items } = await client.dataset(run.defaultDatasetId).listItems();

        // if (!items.length) throw new Error("No reviews found.");

        const reviews = items.map(item => item.reviewDescription);
        return reviews;
    };

export {getAmazonProductData,getAmazonReviews };
