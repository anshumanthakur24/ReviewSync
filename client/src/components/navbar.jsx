"use client"
import { Link, useLocation } from "react-router-dom"
import { Cookie, Search, User } from "lucide-react"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { useEffect, useState } from "react"

export default function Navbar() {
    const [loggedIn, setLoggedIn] = useState(false)    
    
    // Function to get cookie value by name
    function getCookie(name) {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop().split(';').shift();
        return null;
    }
    
    useEffect(() => {
        // More robust check for authentication
        const checkAuth = () => {
            // Try to get the cookie
            const token = getCookie('accessToken');
            
            // For debugging
            console.log("Current cookies:", document.cookie);
            console.log("Auth token found:", token ? "Yes" : "No");
            
            if (token) {
                setLoggedIn(true);
            } else {
                // Alternative approach: check if we're already logged in via an API endpoint
                // This is useful if cookies are HTTP-only and not accessible via JavaScript
                fetch('http://localhost:5173/api/check-auth', {
                    method: 'GET',
                    credentials: 'include', // Important to include cookies
                })
                .then(response => {
                    if (response.ok) {
                        setLoggedIn(true);
                    } else {
                        setLoggedIn(false);
                    }
                })
                .catch(error => {
                    console.error("Auth check failed:", error);
                    // If API check fails, fall back to checking URL parameters for authentication state
                    const urlParams = new URLSearchParams(window.location.search);
                    if (urlParams.get('auth') === 'success') {
                        setLoggedIn(true);
                    } else {
                        setLoggedIn(false);
                    }
                });
            }
        };
        
        checkAuth();
        
        // Check auth on page focus and URL changes
        window.addEventListener('focus', checkAuth);
        
        return () => {
            window.removeEventListener('focus', checkAuth);
        };
    }, []);
    
    // Also check auth status when pathname changes
    const location = useLocation();
    const pathname = location.pathname;
    
    useEffect(() => {
        // Re-check auth status when navigation occurs
        const token = getCookie('accessToken');
        if (token) {
            setLoggedIn(true);
        }
    }, [pathname]);
    
    const isCustomerPath =
        pathname.includes("/search") ||
        pathname.includes("/analysis") ||
        pathname.includes("/comparison") ||
        pathname === "/customer";

    const handleLogout = () => {
        // Delete the cookie
        document.cookie = "accessToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        // Also try with specific path
        document.cookie = "accessToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=localhost;";
        
        // Force update login state
        setLoggedIn(false);
        window.location.href = "/login";
    };

    return (
        <header className="bg-[#1a2653] text-white">
            <div className="container mx-auto px-4 py-3 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-white/10 rounded flex items-center justify-center">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M3 5H21V9H3V5Z" stroke="white" strokeWidth="2" />
                            <path d="M3 11H21V15H3V11Z" stroke="white" strokeWidth="2" />
                            <path d="M3 17H21V21H3V17Z" stroke="white" strokeWidth="2" />
                            <path d="M7 7H7.01M7 13H7.01M7 19H7.01" stroke="white" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                    </div>
                    <span className="font-bold text-xl">REVIEW SYNC</span>
                </Link>

                {isCustomerPath && (
                    <div className="flex-1 max-w-xl mx-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <Input
                                placeholder="Search Your Brand"
                                className="pl-10 bg-[#2a3a6a] border-none text-white placeholder:text-gray-400 focus-visible:ring-1 focus-visible:ring-blue-400"
                            />
                        </div>
                    </div>
                )}

                <div className="flex items-center gap-4">
                    {pathname !== "/" && pathname !== "/customer" && pathname !== "/business" && (
                        <>
                            {!pathname.includes("/login") && !pathname.includes("/register") && (
                                <>
                                    {!loggedIn && (
                                        <Link to="/login">
                                            <Button variant="ghost" className="text-white hover:bg-white/10">
                                                Login
                                            </Button>
                                        </Link>
                                    )}
                                    
                                    {loggedIn && (
                                        <Button 
                                            variant="ghost" 
                                            className="text-white hover:bg-white/10" 
                                            onClick={handleLogout}
                                        >
                                            Logout
                                        </Button>
                                    )}
                                </>
                            )}

                            <Link to="http://localhost:5173/profile">
                                <Button variant="ghost" className="text-white hover:bg-white/10">
                                    <User className="h-5 w-5" />
                                </Button>
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    )
}