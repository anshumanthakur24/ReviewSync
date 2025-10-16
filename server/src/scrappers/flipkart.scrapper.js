//https://console.apify.com/actors/ts0ZRLm7P6EEpTMO8/input?addFromActorId=ts0ZRLm7P6EEpTMO8
import { ApifyClient } from 'apify-client';
// import { chatWithDeepSeek } from "./chat.js";

const client = new ApifyClient({
    token: process.env.APIFY_API_TOKEN,
});

const extractProductData=async(product) =>{
  if (!product) {
      console.error("Error: Product data is undefined!");
      return {};
  }
  
  return {
      name: product?.current_variant?.title || product?.brand || "N/A",
      image :(product?.main_image || product?.current_variant?.images?.[0])?.replace("rukmini1", "rukminim2") || "No image available",
      specifications: product?.current_variant?.specs[0]?.attributes?.reduce((acc, { name, values }) => {
        if (values && values.length > 0) {
          acc[name] = values[0]; // Use the first value in the values array
        }
        return acc;
      }, {}) || {},
      Realprice: product?.current_variant?.prices?.[0]?.amount || 0,
      DiscountedPrice: product?.current_variant?.prices?.[1]?.amount || 0,
      Currency: product?.current_variant?.prices?.[0]?.currency || "Currency not available",
      totalReviews: product?.rating_info?.review_count || 0,
      starRating: product?.rating_info?.average || 0
  };
}

const getFlipkartProductData=async (url, maxItemsCount = 30, useApifyProxy = true, apifyProxyGroups = ["RESIDENTIAL"], detailedVariants = false)=> {
    // Prepare Actor input
    const input = {
        "start_urls": [
            { "url": url }
        ],
        "max_items_count": maxItemsCount,
        "max_items_per_url": 0,
        "detailed_variants": detailedVariants,
        "proxySettings": {
            "useApifyProxy": useApifyProxy,
            "apifyProxyGroups": apifyProxyGroups
        }
    };
    try {
        
        const run = await client.actor("ts0ZRLm7P6EEpTMO8").call(input);

        const { items } = await client.dataset(run.defaultDatasetId).listItems();

        const product=extractProductData(items[0]);
        return product;
    } catch (error) {
        console.error('Error while scraping Flipkart data:', error);
        throw error;
    }
}

const getFlipkartReviews = async (start_urls, max_items = 40, max_reviews_per_product = 50, sort_by = "MOST_RECENT") => {
    try {
        // Ensure start_urls is an array
        const urls = Array.isArray(start_urls) ? start_urls : [start_urls];

        // Validate input
        if (!urls.length) throw new Error("No valid URLs provided.");

        // Prepare input for Apify Actor
        const input = {
            start_urls: urls.map(url => ({ url })),
            max_items,
            max_reviews_per_product,
            sort_by
        };

        // Call the Apify Actor
        const run = await client.actor("COcmxYbB46nexspPD").call(input);
        const { items } = await client.dataset(run.defaultDatasetId).listItems();

        if (!items.length) throw new Error("No reviews found.");

        // Extract reviews
        const reviews = items.map(item => item.text);
        return reviews;
    } catch (error) {
        console.error("Error fetching reviews from flipkart", error.message);
    }
};


export { getFlipkartReviews ,getFlipkartProductData,};