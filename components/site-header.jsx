'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { toast } from 'sonner'
import { Navigation, Menu, User, BookOpen, Pencil, KeyRound, LogOut } from 'lucide-react'

export default function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [user, setUser] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('userToken')
    const userData = localStorage.getItem('userData')
    if (token && userData) {
      setUser(JSON.parse(userData))
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('userToken')
    localStorage.removeItem('userData')
    setUser(null)
    toast.success('Logged out successfully')
  }

  return (
    <header className="sticky top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <a href="/home" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Navigation className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-primary">Voyage</span>
          </a>

          <nav className="hidden md:flex items-center gap-8">
            <a href="/home" className="text-gray-600 hover:text-primary transition-colors">
              Home
            </a>
            <a href="/packages" className="text-gray-600 hover:text-primary transition-colors">
              Packages
            </a>
            <a href="/fleet" className="text-gray-600 hover:text-primary transition-colors">
              Fleet
            </a>
            <a href="/blog" className="text-gray-600 hover:text-primary transition-colors">
              Blog
            </a>
            <a href="/contact" className="text-gray-600 hover:text-primary transition-colors">
              Contact
            </a>
            <a href="/why-us" className="text-gray-600 hover:text-primary transition-colors">
              Why Us
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 text-gray-700 hover:text-primary transition-colors">
                      <User className="w-4 h-4" />
                      <span>{user.name || 'Profile'}</span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <a href="/my-bookings" className="cursor-pointer">
                        <BookOpen className="w-4 h-4 mr-2" />
                        View Booking
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <a href="/edit-profile" className="cursor-pointer">
                        <Pencil className="w-4 h-4 mr-2" />
                        Edit Profile
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <a href="/change-password" className="cursor-pointer">
                        <KeyRound className="w-4 h-4 mr-2" />
                        Change Password
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600">
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <a href="/auth" className="text-gray-600 hover:text-primary transition-colors">
                  Login
                </a>
                <a href="/auth">
                  <Button size="sm">Sign Up</Button>
                </a>
              </>
            )}
          </div>

          <div className="md:hidden flex items-center gap-1">
            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="p-2 rounded-md text-gray-700 hover:bg-gray-100"
                    aria-label="Open profile menu"
                  >
                    <User className="w-5 h-5" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <a href="/my-bookings" className="cursor-pointer">
                      <BookOpen className="w-4 h-4 mr-2" />
                      View Booking
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <a href="/edit-profile" className="cursor-pointer">
                      <Pencil className="w-4 h-4 mr-2" />
                      Edit Profile
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <a href="/change-password" className="cursor-pointer">
                      <KeyRound className="w-4 h-4 mr-2" />
                      Change Password
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600">
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            <button
              className="p-2"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Open navigation menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t"
            >
              <nav className="flex flex-col py-4 gap-2">
                <a href="/home" className="px-4 py-2 text-gray-600 hover:bg-gray-50" onClick={() => setMobileMenuOpen(false)}>
                  Home
                </a>
                <a href="/packages" className="px-4 py-2 text-gray-600 hover:bg-gray-50" onClick={() => setMobileMenuOpen(false)}>
                  Packages
                </a>
                <a href="/fleet" className="px-4 py-2 text-gray-600 hover:bg-gray-50" onClick={() => setMobileMenuOpen(false)}>
                  Fleet
                </a>
                <a href="/blog" className="px-4 py-2 text-gray-600 hover:bg-gray-50" onClick={() => setMobileMenuOpen(false)}>
                  Blog
                </a>
                <a href="/contact" className="px-4 py-2 text-gray-600 hover:bg-gray-50" onClick={() => setMobileMenuOpen(false)}>
                  Contact
                </a>
                <a href="/why-us" className="px-4 py-2 text-gray-600 hover:bg-gray-50" onClick={() => setMobileMenuOpen(false)}>
                  Why Us
                </a>

                <div className="border-t mt-2 pt-3">
                  {user ? (
                    <>
                      <a href="/my-bookings" className="px-4 py-2 text-gray-600 hover:bg-gray-50" onClick={() => setMobileMenuOpen(false)}>
                        View Booking
                      </a>
                      <a href="/edit-profile" className="px-4 py-2 text-gray-600 hover:bg-gray-50" onClick={() => setMobileMenuOpen(false)}>
                        Edit Profile
                      </a>
                      <a href="/change-password" className="px-4 py-2 text-gray-600 hover:bg-gray-50" onClick={() => setMobileMenuOpen(false)}>
                        Change Password
                      </a>
                      <button
                        onClick={() => {
                          handleLogout()
                          setMobileMenuOpen(false)
                        }}
                        className="px-4 py-2 text-left text-red-600 hover:bg-gray-50 w-full"
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <a href="/auth" className="px-4 py-2 text-gray-600 hover:bg-gray-50" onClick={() => setMobileMenuOpen(false)}>
                        Login
                      </a>
                      <a href="/auth" className="px-4 py-2 text-primary font-medium hover:bg-gray-50" onClick={() => setMobileMenuOpen(false)}>
                        Sign Up
                      </a>
                    </>
                  )}
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}

