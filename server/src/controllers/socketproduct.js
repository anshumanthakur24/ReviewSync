import { Server as SocketIOServer } from 'socket.io';
import http from 'http';
import express from 'express';
import { Product, Brand } from './models'; // Import your models
import { getAmazonProductData, getAmazonReviews } from './amazonScraper';
import { getFlipkartProductData, getFlipkartReviews } from './flipkartScraper';
import { reviewAnalysis } from './reviewAnalysis';

// Create an Express app
const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
    cors: {
        origin: "*", // Allow all origins in development
        methods: ["GET", "POST"]
    }
});

// Store active connections by product ID
const activeConnections = new Map();

// WebSocket connection handler
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Handle client requesting product updates
    socket.on('subscribe_product', async (product_id) => {
        console.log(`Client ${socket.id} subscribed to product ${product_id}`);

        // Add this socket to the product's room
        socket.join(`product:${product_id}`);

        // Check if this product is already being processed
        if (!activeConnections.has(product_id)) {
            // Create a new set for this product ID
            activeConnections.set(product_id, new Set());

            // Start processing the product
            populateFieldWithWebsocket(product_id);
        }

        // Add this socket to the product's active connections
        activeConnections.get(product_id).add(socket.id);

        // Handle disconnection
        socket.on('disconnect', () => {
            console.log(`Client ${socket.id} disconnected`);

            // Remove this socket from all products it was subscribed to
            for (const [pid, connections] of activeConnections.entries()) {
                if (connections.has(socket.id)) {
                    connections.delete(socket.id);

                    // If no more connections for this product, clean up
                    if (connections.size === 0) {
                        activeConnections.delete(pid);
                    }
                }
            }
        });

        // Handle unsubscribe
        socket.on('unsubscribe_product', (pid) => {
            console.log(`Client ${socket.id} unsubscribed from product ${pid}`);
            socket.leave(`product:${pid}`);

            if (activeConnections.has(pid)) {
                activeConnections.get(pid).delete(socket.id);

                if (activeConnections.get(pid).size === 0) {
                    activeConnections.delete(pid);
                }
            }
        });
    });
});

// Modified populateField function to emit WebSocket updates
const populateFieldWithWebsocket = async (product_id) => {
    try {
        // Emit initial status
        io.to(`product:${product_id}`).emit('status_update', {
            product_id,
            status: 'started',
            message: 'Starting to fetch product data',
            progress: 0
        });

        // Fetch base product data
        const product = await Product.findById(product_id);
        if (!product) {
            io.to(`product:${product_id}`).emit('status_update', {
                product_id,
                status: 'error',
                message: 'Product not found in database',
                progress: 0
            });
            return null;
        }

        // Emit update that we found the product
        io.to(`product:${product_id}`).emit('status_update', {
            product_id,
            status: 'in_progress',
            message: 'Product found, fetching platform data',
            progress: 10,
            data: { product_name: product.name }
        });

        // Fetch Amazon data
        let amazonProductData = {};
        if (product.platformLinks.amazon) {
            io.to(`product:${product_id}`).emit('status_update', {
                product_id,
                status: 'in_progress',
                message: 'Fetching Amazon product data',
                progress: 20
            });

            amazonProductData = await getAmazonProductData(product.platformLinks.amazon);

            io.to(`product:${product_id}`).emit('status_update', {
                product_id,
                status: 'in_progress',
                message: 'Amazon product data fetched',
                progress: 30,
                data: { amazon: { price: amazonProductData.DiscountedPrice } }
            });
        }

        // Fetch Flipkart data
        let flipkartProductData = {};
        if (product.platformLinks.flipkart) {
            io.to(`product:${product_id}`).emit('status_update', {
                product_id,
                status: 'in_progress',
                message: 'Fetching Flipkart product data',
                progress: 40
            });

            flipkartProductData = await getFlipkartProductData(product.platformLinks.flipkart);

            io.to(`product:${product_id}`).emit('status_update', {
                product_id,
                status: 'in_progress',
                message: 'Flipkart product data fetched',
                progress: 50,
                data: { flipkart: { price: flipkartProductData.DiscountedPrice } }
            });
        }

        // Fetch Amazon reviews
        let amazonReviews = [];
        if (product.platformLinks.amazon) {
            io.to(`product:${product_id}`).emit('status_update', {
                product_id,
                status: 'in_progress',
                message: 'Fetching Amazon reviews',
                progress: 60
            });

            amazonReviews = await getAmazonReviews(product.platformLinks.amazon) || [];

            io.to(`product:${product_id}`).emit('status_update', {
                product_id,
                status: 'in_progress',
                message: `Fetched ${amazonReviews.length} Amazon reviews`,
                progress: 65
            });
        }

        // Fetch Flipkart reviews
        let flipkartReviews = [];
        if (product.platformLinks.flipkart) {
            io.to(`product:${product_id}`).emit('status_update', {
                product_id,
                status: 'in_progress',
                message: 'Fetching Flipkart reviews',
                progress: 70
            });

            flipkartReviews = await getFlipkartReviews(product.platformLinks.flipkart) || [];

            io.to(`product:${product_id}`).emit('status_update', {
                product_id,
                status: 'in_progress',
                message: `Fetched ${flipkartReviews.length} Flipkart reviews`,
                progress: 75
            });
        }

        // Getting image
        const imageLink = amazonProductData.image || flipkartProductData.image || "";

        // Getting price
        const bestPrice = Math.min(
            parseInt(amazonProductData.DiscountedPrice) || Infinity,
            parseInt(flipkartProductData.DiscountedPrice) || Infinity
        ) || 0;

        // Getting specifications
        const specifications = amazonProductData.specifications || flipkartProductData.specifications || {};

        // Available On
        const availableOn = [];
        if (product.platformLinks.amazon) availableOn.push('Amazon');
        if (product.platformLinks.flipkart) availableOn.push('Flipkart');

        // Getting total reviews
        const totalReviews = (parseInt(amazonProductData.totalReviews) || 0) + (parseInt(flipkartProductData.totalReviews) || 0);

        // Consolidate all reviews
        const reviews = [
            ...(Array.isArray(amazonReviews) ? amazonReviews : []),
            ...(Array.isArray(flipkartReviews) ? flipkartReviews : []),
        ];

        // Emit update about review analysis
        io.to(`product:${product_id}`).emit('status_update', {
            product_id,
            status: 'in_progress',
            message: 'Analyzing reviews',
            progress: 80,
            data: { total_reviews: reviews.length }
        });

        // Summarize reviews
        const summary = await reviewAnalysis(reviews);

        if (!summary) {
            io.to(`product:${product_id}`).emit('status_update', {
                product_id,
                status: 'error',
                message: 'Error while summarizing reviews',
                progress: 85
            });
            return null;
        }

        // Update product with all collected data
        io.to(`product:${product_id}`).emit('status_update', {
            product_id,
            status: 'in_progress',
            message: 'Updating product with collected data',
            progress: 90
        });

        // Update product in database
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
            io.to(`product:${product_id}`).emit('status_update', {
                product_id,
                status: 'error',
                message: 'Error updating product in database',
                progress: 95
            });
            return null;
        }

        // Update Brand with product reference
        await Brand.findByIdAndUpdate(product.brandId, {
            $addToSet: { products: populateProduct._id }
        }, { new: true });

        // Final success update with complete data
        io.to(`product:${product_id}`).emit('status_update', {
            product_id,
            status: 'completed',
            message: 'Product data population completed successfully',
            progress: 100,
            data: populateProduct
        });

        return populateProduct;
    } catch (error) {
        console.error("Error fetching product:", error);

        // Emit error update
        io.to(`product:${product_id}`).emit('status_update', {
            product_id,
            status: 'error',
            message: `Error: ${error.message}`,
            progress: 0
        });

        return null;
    }
};

// REST API endpoint to trigger product population
app.post('/api/populate-product/:productId', async (req, res) => {
    const productId = req.params.productId;

    // Same logic as the POST handler
    if (activeConnections.has(productId)) {
        return res.status(200).json({
            success: true,
            message: 'Product population already in progress',
            socketUrl: `ws://${req.headers.host}`
        });
    }

    activeConnections.set(productId, new Set());
    populateFieldWithWebsocket(productId);

    res.status(200).json({
        success: true,
        message: 'Product population started',
        socketUrl: `ws://${req.headers.host}`,
        productId
    });
});
// Start the server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`WebSocket server running on port ${PORT}`);
});

export { app, server, io };