"use client"

import { useState, useEffect,useRef } from "react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "../components/ui/card"
import { Input } from "../components/ui/input"
import { Textarea } from "../components/ui/textarea"
import { Label } from "../components/ui/label"
import { Upload, Loader2 } from "lucide-react"


export default function ProfilePage() {
  const [brandName, setBrandName] = useState("")
  const [brandDescription, setBrandDescription] = useState("")
  const [email, setEmail] = useState("")
  const [logo, setLogo] = useState(null)

  const [isEditing, setIsEditing] = useState(false)
  const [isLogoEditing, setIsLogoEditing] = useState(false)
  const [newLogoFile, setNewLogoFile] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const fileInputRef = useRef(null)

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
          const { brandname, email, brandLogo, description } = data.data
          setBrandName(brandname || "")
          setEmail(email || "")
          setLogo(brandLogo ? brandLogo : null)
          setBrandDescription(description || "")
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

  const handleLogoUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setNewLogoFile(file)
      setLogo(URL.createObjectURL(file))
    }
  }

  const toggleEditMode = () => {
    if (isEditing) {
      handleSaveChanges()
    } else {
      setIsEditing(true)
    }
  }

  const handleSaveChanges = async () => {
    setIsLoading(true)

    try {
      if (newLogoFile) {
        const formData = new FormData()
        formData.append("logo", newLogoFile)

        const resLogo = await fetch(`http://localhost:3000/api/v1/brands/update-logo`, {
          method: "PATCH",
          credentials: "include",
          body: formData,
        })

        const logoData = await resLogo.json()
        if (!logoData.success) {
          throw new Error("Logo update failed")
        }
      }

      const profileData = {
        brandname: brandName,
        description: brandDescription,
      }

      const resProfile = await fetch(`http://localhost:3000/api/v1/brands/update-profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(profileData),
      })

      const profileResp = await resProfile.json()
      if (!profileResp.success) {
        throw new Error("Profile update failed")
      }

      alert("Profile updated successfully")
      setIsEditing(false)
      setIsLogoEditing(false)
      setNewLogoFile(null)
    } catch (error) {
      console.error("Error updating profile:", error)
      alert("An error occurred while updating your profile.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container max-w-2xl mx-auto px-4 py-12">
      <Card className="w-full">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Profile</CardTitle>
          <CardDescription>Manage your brand's profile and logo</CardDescription>
        </CardHeader>
        <CardContent>
        <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
               <div className="w-20 h-20 rounded-full border border-gray-300 overflow-hidden">
                    {logo ? (
                    <img src={logo} alt="Brand Logo" className="w-full h-full object-cover" />
                    ) : (
                     <div className="w-full h-full flex items-center justify-center text-gray-500">No Logo</div>
                      )}
                </div>

                {isEditing && (
          <>
        <input
          type="file"
          accept="image/*"
          onChange={handleLogoUpload}
          ref={fileInputRef}
          className="hidden"
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            if (fileInputRef.current) {
              fileInputRef.current.click()
            }
          }}
          className="flex items-center gap-1 mt-1"
        >
          <Upload className="h-4 w-4" /> Upload New Logo
        </Button>
      </>
    )}
  </div>
</div>



          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="brandName">Brand Name</Label>
              {isEditing ? (
                <Input
                  id="brandName"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                />
              ) : (
                <div className="text-lg font-medium">{brandName}</div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <div className="text-lg font-medium">{email}</div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="brandDescription">Brand Description</Label>
              {isEditing ? (
                <Textarea
                  id="brandDescription"
                  rows={4}
                  value={brandDescription}
                  onChange={(e) => setBrandDescription(e.target.value)}
                />
              ) : (
                <div className="text-lg font-medium">{brandDescription}</div>
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-end space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={toggleEditMode}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            {isEditing ? "Save Changes" : "Edit Profile"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
