import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";



const app = express();
app.use(cors({
  origin: ["http://localhost:5173"],
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
}));app.options('*', cors());
app.use(cookieParser());
 


app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());
app.use(express.static("public"))

// Routes Import
import brandRouter from "./routes/brand.routes.js";
import productRouter from "./routes/product.routes.js";

// Routes Declaration
app.use("/api/v1/brands", brandRouter);
app.use("/api/v1/products", productRouter);

export { app };
