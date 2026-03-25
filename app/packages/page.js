'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { toast } from 'sonner'
import SiteHeader from '@/components/site-header'
import SiteFooter from '@/components/site-footer'
import { 
  Navigation, Star, Clock, MapPin, Check, X, Phone, Mail, User,
  ArrowLeft, Calendar, Users, ChevronRight, Search, CreditCard
} from 'lucide-react'

// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
}

// Header Component
function Header() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('userToken')
    const userData = localStorage.getItem('userData')
    if (token && userData) {
      setUser(JSON.parse(userData))
    }
  }, [])

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <a href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Navigation className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-primary">Voyage</span>
          </a>

          <nav className="hidden md:flex items-center gap-8">
            <a href="/" className="text-gray-600 hover:text-primary transition-colors">Home</a>
            <a href="/packages" className="text-primary font-medium">Packages</a>
            <a href="/fleet" className="text-gray-600 hover:text-primary transition-colors">Fleet</a>
            <a href="/blog" className="text-gray-600 hover:text-primary transition-colors">Blog</a>
          </nav>

          <div className="flex items-center gap-4">
            {user ? (
              <a href="/my-bookings" className="flex items-center gap-2 text-gray-600 hover:text-primary">
                <User className="w-4 h-4" />
                <span className="hidden md:inline">{user.name}</span>
              </a>
            ) : (
              <a href="/auth">
                <Button size="sm">Login</Button>
              </a>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

// Booking Modal with Razorpay Payment
function BookingModal({ open, onClose, packageData }) {
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [travelDate, setTravelDate] = useState('')
  const [travelers, setTravelers] = useState('2')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('userToken')
    const userData = localStorage.getItem('userData')
    if (token && userData) {
      const parsedUser = JSON.parse(userData)
      setCustomerName(parsedUser.name || '')
      setCustomerPhone(parsedUser.phone || '')
      setCustomerEmail(parsedUser.email || '')
    }
  }, [open])

  const totalAmount = (packageData?.price || 0) * parseInt(travelers || 1)

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true)
        return
      }
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const handlePayment = async () => {
    if (!customerName || !customerPhone || !travelDate) {
      toast.error('Please fill in all required fields')
      return
    }

    const token = localStorage.getItem('userToken')
    if (!token) {
      toast.error('Please login to book')
      window.location.href = '/auth'
      return
    }

    setLoading(true)
    
    try {
      const scriptLoaded = await loadRazorpayScript()
      if (!scriptLoaded) {
        toast.error('Failed to load payment gateway')
        setLoading(false)
        return
      }

      const amount = totalAmount * 100 // Convert to paise

      const orderRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amount,
          bookingType: 'package'
        })
      })

      const orderData = await orderRes.json()
      
      if (orderData.error) {
        if (orderData.requireLogin) {
          window.location.href = '/auth'
          return
        }
        toast.error(orderData.error)
        setLoading(false)
        return
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Voyage Travel',
        description: `Package Booking - ${packageData?.title}`,
        order_id: orderData.orderId,
        handler: async function (response) {
          try {
            const verifyRes = await fetch('/api/payment/verify', {
              method: 'POST',
              headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                bookingData: {
                  type: 'package',
                  customerName,
                  customerPhone,
                  customerEmail,
                  packageId: packageData?.id,
                  packageTitle: packageData?.title,
                  totalPrice: totalAmount,
                  duration: packageData?.duration,
                  travelDate,
                  travelers: parseInt(travelers)
                }
              })
            })

            const verifyData = await verifyRes.json()
            
            if (verifyData.success) {
              toast.success('Payment successful! Package booked.')
              onClose()
              setCustomerName('')
              setCustomerPhone('')
              setCustomerEmail('')
              setTravelDate('')
              setTravelers('2')
            } else {
              toast.error('Payment verification failed')
            }
          } catch (error) {
            toast.error('Payment verification failed')
          }
        },
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone
        },
        theme: {
          color: '#2563eb'
        },
        modal: {
          ondismiss: function() {
            setLoading(false)
          }
        }
      }

      const razorpay = new window.Razorpay(options)
      razorpay.open()
      
    } catch (error) {
      console.error('Payment error:', error)
      toast.error('Payment failed')
    } finally {
      setLoading(false)
    }
  }

  // Check if user is logged in
  if (open && !localStorage.getItem('userToken')) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Login Required</DialogTitle>
            <DialogDescription>
              Please login to book a package
            </DialogDescription>
          </DialogHeader>
          <div className="text-center py-6">
            <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 mb-6">You need to be logged in to make a booking</p>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <a href="/auth"><Button>Login / Sign Up</Button></a>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  if (!packageData) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Book Package</DialogTitle>
          <DialogDescription>
            {packageData.title} - {packageData.duration}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Travel Date *</Label>
              <div className="relative mt-1">
                <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  type="date"
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="pl-10"
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
            </div>
            <div>
              <Label>No. of Travelers *</Label>
              <div className="relative mt-1">
                <Users className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  type="number"
                  min="1"
                  max="20"
                  value={travelers}
                  onChange={(e) => setTravelers(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
          </div>
          <div>
            <Label>Full Name *</Label>
            <div className="relative mt-1">
              <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Enter your name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>
          <div>
            <Label>Phone Number *</Label>
            <div className="relative mt-1">
              <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                type="tel"
                placeholder="Enter phone number"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>
          <div>
            <Label>Email (Optional)</Label>
            <div className="relative mt-1">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                type="email"
                placeholder="Enter email address"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Price Summary */}
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Price per person</span>
              <span>₹{packageData.price?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Travelers</span>
              <span>x {travelers}</span>
            </div>
            <div className="border-t mt-2 pt-2 flex justify-between items-center font-bold">
              <span>Total</span>
              <span className="text-primary text-xl">₹{totalAmount.toLocaleString()}</span>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handlePayment} disabled={loading} className="gap-2">
              <CreditCard className="w-4 h-4" />
              {loading ? 'Processing...' : 'Pay Now'}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Package Detail Modal
function PackageDetailModal({ open, onClose, packageData, onBook }) {
  if (!packageData) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="relative h-64 -mx-6 -mt-6 mb-4">
          <img
            src={packageData.images?.[0] || 'https://images.unsplash.com/photo-1534695215921-52f8a19e7909'}
            alt={packageData.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-4 left-6 right-6 text-white">
            <Badge className="mb-2 bg-white/20">{packageData.duration}</Badge>
            <h2 className="text-2xl font-bold">{packageData.title}</h2>
          </div>
        </div>

        <div className="space-y-6">
          <p className="text-gray-600">{packageData.description}</p>

          {/* Itinerary */}
          {packageData.itinerary?.length > 0 && (
            <div>
              <h3 className="font-semibold text-lg mb-3">Itinerary</h3>
              <div className="space-y-2">
                {packageData.itinerary.map((item, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-medium text-primary">{index + 1}</span>
                    </div>
                    <span className="text-gray-600">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Inclusions & Exclusions */}
          <div className="grid md:grid-cols-2 gap-4">
            {packageData.inclusions?.length > 0 && (
              <div className="bg-green-50 rounded-lg p-4">
                <h4 className="font-medium text-green-800 mb-2">Inclusions</h4>
                <ul className="space-y-1">
                  {packageData.inclusions.map((item, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm text-green-700">
                      <Check className="w-4 h-4" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {packageData.exclusions?.length > 0 && (
              <div className="bg-red-50 rounded-lg p-4">
                <h4 className="font-medium text-red-800 mb-2">Exclusions</h4>
                <ul className="space-y-1">
                  {packageData.exclusions.map((item, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm text-red-700">
                      <X className="w-4 h-4" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Price & Book */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div>
              <span className="text-3xl font-bold text-primary">₹{packageData.price?.toLocaleString()}</span>
              <span className="text-gray-500">/person</span>
            </div>
            <Button size="lg" onClick={() => { onClose(); onBook(packageData); }}>
              Book Now
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function PackagesPage() {
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPackage, setSelectedPackage] = useState(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [bookingPackage, setBookingPackage] = useState(null)

  useEffect(() => {
    fetchPackages()
  }, [])

  const fetchPackages = async () => {
    try {
      const res = await fetch('/api/packages?enabled=true')
      const data = await res.json()
      setPackages(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Failed to fetch packages:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredPackages = packages.filter(pkg => 
    pkg.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pkg.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleViewDetails = (pkg) => {
    setSelectedPackage(pkg)
    setShowDetailModal(true)
  }

  const handleBook = (pkg) => {
    setBookingPackage(pkg)
    setShowBookingModal(true)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SiteHeader />

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary to-blue-700 text-white py-16">
        <div className="container mx-auto px-4">
          <a href="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </a>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Travel Packages</h1>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl">
            Discover our handpicked travel packages for unforgettable experiences across India
          </p>

          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search packages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 bg-white text-gray-900 h-12"
            />
          </div>
        </div>
      </section>

      {/* Packages Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 h-56 rounded-t-lg" />
                  <div className="bg-white p-4 rounded-b-lg">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredPackages.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg">No packages found</p>
            </div>
          ) : (
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filteredPackages.map((pkg) => (
                <motion.div key={pkg.id} variants={fadeInUp}>
                  <Card className="overflow-hidden hover:shadow-xl transition-shadow h-full flex flex-col">
                    <div className="relative h-56 overflow-hidden cursor-pointer" onClick={() => handleViewDetails(pkg)}>
                      <img
                        src={pkg.images?.[0] || 'https://images.unsplash.com/photo-1534695215921-52f8a19e7909'}
                        alt={pkg.title}
                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute top-3 right-3">
                        <Badge className="bg-white/90 text-primary">
                          {pkg.duration}
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="p-5 flex-1">
                      <h3 className="font-semibold text-xl mb-2 cursor-pointer hover:text-primary" onClick={() => handleViewDetails(pkg)}>
                        {pkg.title}
                      </h3>
                      <p className="text-gray-500 text-sm mb-4 line-clamp-2">{pkg.description}</p>
                      
                      {/* Rating */}
                      <div className="flex items-center gap-1 text-amber-500 mb-4">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-current" />
                        ))}
                        <span className="text-gray-500 text-sm ml-2">(48 reviews)</span>
                      </div>

                      {/* Quick Info */}
                      <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                        {pkg.inclusions?.slice(0, 3).map((item, i) => (
                          <span key={i} className="bg-gray-100 px-2 py-1 rounded">{item}</span>
                        ))}
                      </div>
                    </CardContent>
                    <CardFooter className="p-5 pt-0 flex items-center justify-between border-t mt-auto">
                      <div>
                        <span className="text-2xl font-bold text-primary">₹{pkg.price?.toLocaleString()}</span>
                        <span className="text-gray-500 text-sm">/person</span>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleViewDetails(pkg)}>
                          Details
                        </Button>
                        <Button size="sm" onClick={() => handleBook(pkg)}>
                          Book Now
                        </Button>
                      </div>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Detail Modal */}
      <PackageDetailModal
        open={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        packageData={selectedPackage}
        onBook={handleBook}
      />

      {/* Booking Modal */}
      <BookingModal
        open={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        packageData={bookingPackage}
      />
      <SiteFooter />
    </div>
  )
}
