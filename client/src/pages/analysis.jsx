import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { FaStar, FaEnvelope, FaTag, FaLink } from "react-icons/fa";

const AnalysisPage = () => {
  const { productId } = useParams();
  const [productData, setProductData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(
          `http://localhost:3000/api/v1/products/${productId}`,
          { withCredentials: true }
        );
        setProductData(res.data.data);
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  if (loading) return <div className="loader">Loading...</div>;
  if (!productData) return <div className="error">Product not found or unauthorized</div>;

  const {
    name,
    description,
    category,
    imageLink,
    specifications = {},
    prices = {},
    platformLinks = {},
    totalReviews = {},
    starRatings = {},
    summary = "N/A",
    brandId = {},
    availableOn = [],
  } = productData;

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>{name || "N/A"}</h1>
      <p style={styles.subtitle}>{description || "No description available"}</p>

      <div style={styles.mainContent}>
        {imageLink && (
          <div style={styles.imageBox}>
            <img src={imageLink} alt={name} style={styles.image} />
          </div>
        )}

        <div style={styles.infoBox}>
          {/* Brand Section */}
          <div style={styles.card}>
            <h2 style={styles.sectionTitle}>
              <span style={styles.headingIcon}><FaTag /></span> Brand
            </h2>
            <p><strong>Name:</strong> {brandId?.brandname || "N/A"}</p>
            <p style={styles.inlineIcon}>
              <FaEnvelope style={styles.icon} /> {brandId?.email || "N/A"}
            </p>
            <p><strong>Category:</strong> {category || "N/A"}</p>
          </div>

          {/* Prices */}
          <div style={styles.card}>
            <h2 style={styles.sectionTitle}>
              <span style={styles.headingIcon}><FaTag /></span> Prices
            </h2>
            {prices?.amazon > 0 && <p><strong>Amazon:</strong> ₹{prices.amazon}</p>}
            {prices?.flipkart > 0 && <p><strong>Flipkart:</strong> ₹{prices.flipkart}</p>}
            {prices?.bestPrice > 0 && <p><strong>Best Price:</strong> ₹{prices.bestPrice}</p>}
            {(prices?.amazon <= 0 && prices?.flipkart <= 0 && prices?.bestPrice <= 0) && <p>N/A</p>}
          </div>

          {/* Ratings and Reviews */}
          <div style={styles.card}>
            <h2 style={styles.sectionTitle}>
              <span style={styles.headingIcon}><FaStar /></span> Ratings & Reviews
            </h2>
            {starRatings?.amazon > 0 && <p><strong>Amazon Rating:</strong> {starRatings.amazon}</p>}
            {starRatings?.flipkart > 0 && <p><strong>Flipkart Rating:</strong> {starRatings.flipkart}</p>}
            {totalReviews?.amazon > 0 && <p><strong>Amazon Reviews:</strong> {totalReviews.amazon}</p>}
            {totalReviews?.flipkart > 0 && <p><strong>Flipkart Reviews:</strong> {totalReviews.flipkart}</p>}
            {totalReviews?.total > 0 && <p><strong>Total Reviews:</strong> {totalReviews.total}</p>}
            {(totalReviews?.total <= 0 && totalReviews?.amazon <= 0 && totalReviews?.flipkart <= 0) && <p>N/A</p>}
          </div>

          {/* Available Platforms */}
          <div style={styles.card}>
            <h2 style={styles.sectionTitle}>
              <span style={styles.headingIcon}><FaLink /></span> Available On
            </h2>
            {availableOn.length > 0 ? (
              <ul>
                {availableOn.map((platform) => (
                  <li key={platform}>
                    <a
                      href={platformLinks?.[platform.toLowerCase()] || "#"}
                      target="_blank"
                      rel="noreferrer"
                      style={styles.link}
                    >
                      {platform === "Flipkart" ? (
                        <img
                          src="https://1000logos.net/wp-content/uploads/2021/02/Flipkart-logo.png"
                          alt="Flipkart"
                          style={{ height: "20px", verticalAlign: "middle" }}
                        />
                      ) : (
                        platform
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p>N/A</p>
            )}
          </div>
        </div>
      </div>

      {/* Specifications */}
      <div style={styles.fullWidthCard}>
        <h2 style={styles.sectionTitle}>
          Specifications
        </h2>
        {Object.keys(specifications).length > 0 ? (
          <ul>
            {Object.entries(specifications).map(([key, value]) => {
              return <li key={key}><strong>{key}:</strong> {typeof value === 'object' ? JSON.stringify(value) : value || "N/A"}</li>;
            })}
          </ul>
        ) : (
          <p>N/A</p>
        )}
      </div>

      {/* Summary */}
      <div style={styles.fullWidthCard}>
        <h2 style={styles.sectionTitle}>Review Summary</h2>
        <div style={styles.summaryBox}>
          {summary}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: "2rem",
    maxWidth: "1200px",
    margin: "0 auto",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    backgroundColor: "#f9f9f9",
  },
  title: {
    fontSize: "2.5rem",
    marginBottom: "0.5rem",
  },
  subtitle: {
    fontSize: "1.2rem",
    color: "#666",
    marginBottom: "2rem",
  },
  mainContent: {
    display: "flex",
    flexWrap: "wrap",
    gap: "2rem",
  },
  imageBox: {
    flex: "1 1 300px",
  },
  image: {
    maxWidth: "100%",
    borderRadius: "12px",
    boxShadow: "0 0 15px rgba(0,0,0,0.1)",
  },
  infoBox: {
    flex: "2 1 600px",
    display: "flex",
    flexDirection: "column",
    gap: "1.5rem",
  },
  card: {
    backgroundColor: "#fff",
    padding: "1.5rem",
    borderRadius: "12px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  },
  fullWidthCard: {
    backgroundColor: "#fff",
    marginTop: "2rem",
    padding: "1.5rem",
    borderRadius: "12px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.05)",
  },
  sectionTitle: {
    marginBottom: "1rem",
    color: "#333",
    fontSize: "1.5rem",
    borderBottom: "1px solid #eee",
    paddingBottom: "0.5rem",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  headingIcon: {
    display: "inline-flex",
    alignItems: "center",
    marginRight: "6px",
  },
  icon: {
    marginRight: "8px",
    verticalAlign: "middle",
  },
  inlineIcon: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  link: {
    color: "#007bff",
    textDecoration: "none",
    display: "inline-block",
    marginBottom: "6px",
  },
  summaryBox: {
    backgroundColor: "#f0f0f0",
    borderRadius: "8px",
    padding: "1rem",
    whiteSpace: "pre-line",
    fontSize: "1rem",
    border: "1px solid #ddd",
    color: "#444",
  },
};

export default AnalysisPage;
