"use client"
import { useEffect,useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, BarChart3, Search, ShoppingBag, Users } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(true)
  useEffect(()=>{
      const token=localStorage.getItem("accessToken")
      if(token){
        window.location.href="/dashboard"
      }
      setIsLoading(false)
    },[])
    if(isLoading) {
      return (
        <div className="flex items-center justify-center h-screen">
          <div className="loader"></div>
        </div>
      )
    } 
    else{
  return (
    <div className="container mx-auto px-4 py-12">
      <section className="text-center max-w-4xl mx-auto mb-16">
        <h1 className="text-4xl md:text-5xl font-bold mb-6">
        Sync Your Product Reviews & get real time analysis of your products performances
        </h1>
        <p className="text-xl text-gray-600 mb-8">
        ReviewSync helps businesses track their product performance and get accurate analysis of its performance. 
        </p>

        <div className="bg-blue-50 p-8 rounded-xl border border-blue-100 animate-fadeIn">
          <h2 className="text-2xl font-bold mb-4">Welcome to ReviewSync</h2>
          <p className="mb-6">
            Register your brand, add your products, and get real-time insights on sales, reviews, and customer
            feedback across all e-commerce platforms.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button size="lg" className="w-full sm:w-auto">
                Register Your Brand <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Login
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <div className="flex justify-center mb-16">
        <img
          src="https://res.cloudinary.com/dqb12zd6w/image/upload/v1744279551/dzkzvhugcowwjeg9mcuw.png"
          alt="ReviewSync Platform"
          width={600}
          height={400}
          className="rounded-lg shadow-lg"
        />
      </div>

      <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-blue-500" />
              Real-time Analytics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription className="text-base">
              Get instant insights on your product performance, sales trends, and customer reviews across all platforms.
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-6 w-6 text-green-500" />
              Smart Search
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription className="text-base">
              Find products easily and get comprehensive information about pricing, reviews, and availability.
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="h-6 w-6 text-purple-500" />
              Price Comparison
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription className="text-base">
              Compare prices across multiple e-commerce platforms to find the best deals for your desired products.
            </CardDescription>
          </CardContent>
        </Card>
      </section>

      <section className="text-center max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold mb-6">Join Thousands of Satisfied Users</h2>
        <p className="text-lg text-gray-600 mb-8">
          Whether you're a business looking to track your product performance or a customer seeking the best deals,
          ReviewSync has you covered.
        </p>
        <div className="flex justify-center">
          <Users className="h-16 w-16 text-blue-500" />
        </div>
      </section>
    </div>
  )
}
}