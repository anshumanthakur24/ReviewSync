"use client"

import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, Plus, Trash2 } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { Textarea } from "../components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"

function ProductCategorySelect({ value, onChange }) {
  const categories = [
    { label: "Electronics", value: "Electronics" },
    { label: "Clothing", value: "Clothing" },
    { label: "Home & Kitchen", value: "Home & Kitchen" },
    { label: "Beauty & Personal Care", value: "Beauty & Personal Care" },
    { label: "Sports & Outdoors", value: "Sports & Outdoors" },
    { label: "Toys & Games", value: "Toys & Games" },
    { label: "Books", value: "Books" },
    { label: "Other", value: "Other" },
  ];

  return (
    <div className="space-y-2">
      <label htmlFor="productCategory" className="block text-sm font-medium text-gray-700">
        Product Category
      </label>
      <select
        id="productCategory"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full max-w-xs border border-gray-300 rounded-md shadow-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      >
        <option value="">Select category</option>
        {categories.map((cat) => (
          <option key={cat.value} value={cat.value}>
            {cat.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function ProductPage() {
  const [productName, setProductName] = useState("")
  const [productDescription, setProductDescription] = useState("")
  const [productCategory, setProductCategory] = useState("")
  const [ecommerceLinks, setEcommerceLinks] = useState([{ platform: "", url: "" }])

  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)  // Loading state
  

  const handleAddLink = () => {
    setEcommerceLinks([...ecommerceLinks, { platform: "", url: "" }])
  }

  const handleRemoveLink = (index) => {
    const newLinks = [...ecommerceLinks]
    newLinks.splice(index, 1)
    setEcommerceLinks(newLinks)
  }

  const handleLinkChange = (index, field, value) => {
    const newLinks = [...ecommerceLinks]
    newLinks[index][field] = value
    setEcommerceLinks(newLinks)

    // Clear error
    if (errors[`link-${index}-${field}`]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[`link-${index}-${field}`]
        return newErrors
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true) // Set loading state to true when submitting

    const newErrors = {}

    if (!productName.trim()) {
      newErrors.productName = "Product name is required"
    }

    if (!productDescription.trim()) {
      newErrors.productDescription = "Product description is required"
    }

    if (!productCategory) {
      newErrors.productCategory = "Product category is required"
    }

    ecommerceLinks.forEach((link, index) => {
      if (link.platform === "") {
        newErrors[`link-${index}-platform`] = "Platform is required"
      }

      if (!link.url.trim()) {
        newErrors[`link-${index}-url`] = "URL is required"
      }

      // Ensure the URL is correct based on the platform selected
      if (link.platform === "amazon" && !link.url.includes("amazon")) {
        newErrors[`link-${index}-url`] = "URL must be an Amazon link"
      }
      if (link.platform === "flipkart" && !link.url.includes("flipkart")) {
        newErrors[`link-${index}-url`] = "URL must be a Flipkart link"
      }
    })

    // Ensure at least one URL is filled (either Amazon or Flipkart)
    if (!ecommerceLinks.some((link) => link.url.trim())) {
      newErrors.links = "At least one e-commerce link (Amazon or Flipkart) is required"
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      setLoading(false) // Set loading state to false if there are validation errors
      return
    }

    // Construct the platformLinks object with Amazon and Flipkart URLs
    const platformLinks = {
      amazon: "",
      flipkart: ""
    }

    ecommerceLinks.forEach((link) => {
      if (link.platform === "amazon" && link.url.trim()) {
        platformLinks.amazon = link.url.trim()
      } else if (link.platform === "flipkart" && link.url.trim()) {
        platformLinks.flipkart = link.url.trim()
      }
    })

    const requestData = {
      name: productName.trim(),
      description: productDescription.trim(),
      category: productCategory,
      platformLinks
    }

    try {
      const response = await fetch(`http://localhost:3000/api/v1/products/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(requestData),
      })

      const data = await response.json()

      setLoading(false) // Set loading state to false after request completion

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong")
      }

      // ✅ Redirect on success
      window.location.href = "/dashboard"
    } catch (error) {
      setLoading(false) // Set loading state to false on error
      alert(error.message)
    }
  }

  const platforms = [
    { label: "Amazon", value: "amazon" },
    { label: "Flipkart", value: "flipkart" }
  ]

  return (
    <div className="container max-w-2xl mx-auto px-4 py-12 relative">
      <Card className="w-full">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Add Your Product</CardTitle>
          <CardDescription>Enter your product details and e-commerce links to start tracking</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="productName">Product Name</Label>
              <Input
                id="productName"
                placeholder="Enter product name"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
              {errors.productName && <p className="text-sm text-red-500">{errors.productName}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="productDescription">Product Description</Label>
              <Textarea
                id="productDescription"
                placeholder="Enter product description"
                rows={4}
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
              />
              {errors.productDescription && <p className="text-sm text-red-500">{errors.productDescription}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4">
                <ProductCategorySelect value={productCategory} onChange={setProductCategory} />
                {errors.productCategory && <p className="text-sm text-red-500">{errors.productCategory}</p>}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>E-commerce Links</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddLink}
                  className="flex items-center gap-1"
                >
                  <Plus className="h-4 w-4" /> Add Link
                </Button>
              </div>

              {ecommerceLinks.map((link, index) => (
                <div key={index} className="space-y-4 border-b border-gray-200 pb-4">
                  <div className="space-y-2">
                    <Label htmlFor={`platform-${index}`}>Platform</Label>
                    <select
                      id={`platform-${index}`}
                      value={link.platform}
                      onChange={(e) => handleLinkChange(index, "platform", e.target.value)}
                      className="block w-full max-w-xs border border-gray-300 rounded-md shadow-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select platform</option>
                      {platforms.map((platform) => (
                        <option key={platform.value} value={platform.value}>
                          {platform.label}
                        </option>
                      ))}
                    </select>
                    {errors[`link-${index}-platform`] && (
                      <p className="text-sm text-red-500">{errors[`link-${index}-platform`]}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`url-${index}`}>Link URL</Label>
                    <Input
                      id={`url-${index}`}
                      placeholder="Enter URL"
                      value={link.url}
                      onChange={(e) => handleLinkChange(index, "url", e.target.value)}
                    />
                    {errors[`link-${index}-url`] && (
                      <p className="text-sm text-red-500">{errors[`link-${index}-url`]}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-center">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => handleRemoveLink(index)}
                      className="text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {errors.links && <p className="text-sm text-red-500">{errors.links}</p>}

            <CardFooter className="flex justify-end space-x-4">
              <Link to="/dashboard" className="text-blue-600 hover:underline">
                Cancel
              </Link>
              <Button type="submit" disabled={loading}>
                {loading ? (<>
                  <div className=' animate-spin rounded-full h-4 w-4 border-b-2 mr-2  border-gray-900'></div>
      Submitting...</>) : "Submit"}
              </Button>
            </CardFooter>
          </form>
        </CardContent>
      </Card>

      {/* Loading Screen */}

    </div>
  )
}
