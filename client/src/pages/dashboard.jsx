"use client"

import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ShoppingBag, Star, Plus, Search } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs"
import { Input } from "../components/ui/input"
import { Badge } from "../components/ui/badge"

export default function DashboardPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(1)
  const [brandName, setBrandName] = useState("")
  const [limit, setLimit] = useState(10)

  const navigate = useNavigate()

  const fetchProducts = async () => {
    try {
      setLoading(true)

      const queryParams = new URLSearchParams({
        page,
        limit,
        query: searchQuery,
        sortBy: "createdAt",
        sortType: "desc"
      }).toString()

      const response = await fetch(`http://localhost:3000/api/v1/products/brand?${queryParams}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // Add authorization if needed
          // 'Authorization': `Bearer ${yourAuthToken}`
        },
        credentials: 'include' // Include cookies in the request
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error("Failed to fetch products")
      }

      const data = await response.json()
      const fetchedProducts = data.data || []
      setProducts(fetchedProducts)
      setError(null)
    } catch (err) {
      console.error("Error fetching products:", err)
      setError(err.message || "Failed to fetch products")
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const response = await fetch(`http://localhost:3000/api/v1/brands/get-profile`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        })

        const data = await response.json()

        if (data.success) {
          const { brandname } = data.data
          setBrandName(brandname || "")
          
        } else {
          alert("Failed to fetch profile data")
        }
      } catch (error) {
        console.error("Error fetching profile data:", error)
        alert("An error occurred while fetching profile data.")
      }
    }

    fetchProfileData()
  }, [])

  const transformProductData = (product) => {
    const amazonRating = product.starRatings?.amazon || 0
    const flipkartRating = product.starRatings?.flipkart || 0

    const hasRatings = amazonRating > 0 || flipkartRating > 0
    const averageRating = hasRatings
      ? ((amazonRating || 0) + (flipkartRating || 0)) / (amazonRating > 0 && flipkartRating > 0 ? 2 : 1)
      : 0

    const platforms = product.availableOn || []
    const price = product.prices?.bestPrice || 0

    return {
      id: product._id,
      name: product.name,
      description: product.description,
      category: product.category || "Uncategorized",
      price: price,
      rating: averageRating,
      totalReviews: product.totalReviews?.total || 0,
      platforms: platforms,
      imageLink: product.imageLink || "",
      summary: product.summary || "No summary available",
      brandName: product.brandDetails?.brandname || "Unknown"
    }
  }

  const filteredProducts = products
    .map(transformProductData)
    .filter(product =>
      searchQuery ? product.name.toLowerCase().includes(searchQuery.toLowerCase()) : true
    )

  useEffect(() => {
    fetchProducts()
  }, [page, limit, searchQuery])

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchProducts()
    }, 500)
    return () => clearTimeout(timeoutId)
  }, [searchQuery])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-7">Welcome, <span className="font-bold">{brandName}</span></h3>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-600">Monitor your products' performance across platforms</p>
        </div>
        <Link to="/product">
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add New Product
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Total Products</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold">{products.length}</div>
              <div className="p-2 bg-blue-100 rounded-full">
                <ShoppingBag className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Average Rating</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold">4.6</div>
              <div className="p-2 bg-yellow-100 rounded-full">
                <Star className="h-5 w-5 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="products" className="mb-8">
        <TabsContent value="products">
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <CardTitle>Your Products</CardTitle>
                <div className="relative w-full md:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                  <Input
                    placeholder="Search products..."
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium">Product</th>
                      <th className="text-left py-3 px-4 font-medium">Price</th>
                      <th className="text-left py-3 px-4 font-medium">Rating</th>
                      <th className="text-left py-3 px-4 font-medium">Platforms</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-gray-500">
                          Loading products...
                        </td>
                      </tr>
                    ) : error ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-red-500">
                          {error}
                        </td>
                      </tr>
                    ) : filteredProducts.length > 0 ? (
                      filteredProducts.map((product) => (
                        <tr
                          key={product.id}
                          className="border-b hover:bg-gray-50 cursor-pointer"
                          onClick={() => navigate(`/analysis/${product.id}`)}
                        >
                          <td className="py-3 px-4">
                            <div>
                              <div className="font-medium">{product.name}</div>
                              <div className="text-sm text-gray-500">{product.category}</div>
                            </div>
                          </td>
                          <td className="py-3 px-4">₹{product.price.toFixed(2)}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                              <span>{product.rating.toFixed(1)}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-wrap gap-1">
                              {product.platforms.map((platform) => (
                                <Badge key={platform} variant="outline" className="capitalize">
                                  {platform}
                                </Badge>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-gray-500">
                          No products found. Try a different search or add a new product.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {products.length > 0 && (
                <div className="flex justify-between items-center mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-gray-500">Page {page}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((prev) => prev + 1)}
                    disabled={products.length < limit}
                  >
                    Next
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
