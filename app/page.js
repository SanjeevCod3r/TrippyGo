'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { toast } from 'sonner'
import SiteHeader from '@/components/site-header'
import SiteFooter from '@/components/site-footer'
import { 
  MapPin, Calendar, Clock, Car, Users, Phone, Mail, User, 
  Plane, Building2, Route, ChevronRight, Star, Shield, 
  Headphones, CreditCard, CheckCircle2, X, Menu, ArrowRight,
  Package, Truck, Navigation, FileText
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [user, setUser] = useState(null)

  useEffect(() => {
    // Check if user is logged in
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
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <a href="/home" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Navigation className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-primary">Voyage</span>
          </a>

          <nav className="hidden md:flex items-center gap-8">
            <a href="/packages" className="text-gray-600 hover:text-primary transition-colors">Packages</a>
            <a href="/fleet" className="text-gray-600 hover:text-primary transition-colors">Fleet</a>
            <a href="/blog" className="text-gray-600 hover:text-primary transition-colors">Blog</a>
            <a href="/contact" className="text-gray-600 hover:text-primary transition-colors">Contact</a>
            <a href="/why-us" className="text-gray-600 hover:text-primary transition-colors">Why Us</a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <a href="/my-bookings" className="flex items-center gap-2 text-gray-600 hover:text-primary">
                  <User className="w-4 h-4" />
                  <span>{user.name || 'My Bookings'}</span>
                </a>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <a href="/auth" className="text-gray-600 hover:text-primary transition-colors">Login</a>
                <a href="/auth">
                  <Button size="sm">Sign Up</Button>
                </a>
              </>
            )}
          </div>

          <button 
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t"
            >
              <nav className="flex flex-col py-4 gap-2">
                <a href="/packages" className="px-4 py-2 text-gray-600 hover:bg-gray-50">Packages</a>
                <a href="/fleet" className="px-4 py-2 text-gray-600 hover:bg-gray-50">Fleet</a>
                <a href="/blog" className="px-4 py-2 text-gray-600 hover:bg-gray-50">Blog</a>
                <a href="/contact" className="px-4 py-2 text-gray-600 hover:bg-gray-50">Contact</a>
                <a href="/why-us" className="px-4 py-2 text-gray-600 hover:bg-gray-50">Why Us</a>
                {user ? (
                  <>
                    <a href="/my-bookings" className="px-4 py-2 text-gray-600 hover:bg-gray-50">My Bookings</a>
                    <button onClick={handleLogout} className="px-4 py-2 text-left text-red-600 hover:bg-gray-50">Logout</button>
                  </>
                ) : (
                  <>
                    <a href="/auth" className="px-4 py-2 text-gray-600 hover:bg-gray-50">Login</a>
                    <a href="/auth" className="px-4 py-2 text-primary font-medium hover:bg-gray-50">Sign Up</a>
                  </>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}

// Hero Section with Cab Booking
function HeroSection({ onBookingSuccess }) {
  const [tripType, setTripType] = useState('local')
  const [pickup, setPickup] = useState('')
  const [drop, setDrop] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [vehicleType, setVehicleType] = useState('sedan')
  const [priceEstimate, setPriceEstimate] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [settings, setSettings] = useState(null)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings')
      const data = await res.json()
      setSettings(data)
    } catch (error) {
      console.error('Failed to fetch settings:', error)
    }
  }

  const getEstimate = async () => {
    if (!pickup || !drop) {
      toast.error('Please enter pickup and drop locations')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/pricing/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pickup, drop, tripType, vehicleType })
      })
      const data = await res.json()
      
      if (data.error) {
        toast.error(data.error)
        return
      }
      
      setPriceEstimate(data)
    } catch (error) {
      toast.error('Failed to get estimate')
    } finally {
      setLoading(false)
    }
  }

  const tripTypes = [
    { value: 'local', label: 'Local', icon: Building2 },
    { value: 'outstation', label: 'Outstation', icon: Route },
    { value: 'airport', label: 'Airport', icon: Plane }
  ]

  return (
    <section className="relative min-h-screen flex items-center pt-16">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1494783367193-149034c05e8f?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwzfHxyb2FkJTIwdHJpcHxlbnwwfHx8fDE3NzQzNDEzNzZ8MA&ixlib=rb-4.1.0&q=85"
          alt="Travel"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
              Your Journey,<br />
              <span className="text-blue-400">Our Priority</span>
            </h1>
            <p className="text-lg text-gray-200 mb-8 max-w-lg">
              Book cabs, explore travel packages, and rent fleet vehicles. 
              Experience premium travel service at the best prices.
            </p>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2 text-white">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                <span>Instant Booking</span>
              </div>
              <div className="flex items-center gap-2 text-white">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                <span>24/7 Support</span>
              </div>
              <div className="flex items-center gap-2 text-white">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                <span>Best Prices</span>
              </div>
            </div>
          </motion.div>

          {/* Booking Form */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Card className="shadow-2xl">
              <CardHeader className="pb-4">
                <CardTitle className="text-2xl">Book Your Ride</CardTitle>
                <CardDescription>Get instant price estimate</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Trip Type Tabs */}
                <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                  {tripTypes.map((type) => {
                    const isDisabled = settings?.tripTypes && !settings.tripTypes[type.value]?.enabled
                    return (
                      <button
                        key={type.value}
                        onClick={() => !isDisabled && setTripType(type.value)}
                        disabled={isDisabled}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md transition-all text-sm ${
                          tripType === type.value 
                            ? 'bg-primary text-white shadow' 
                            : isDisabled 
                              ? 'text-gray-400 cursor-not-allowed'
                              : 'text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        <type.icon className="w-4 h-4" />
                        {type.label}
                      </button>
                    )
                  })}
                </div>

                {/* Pickup & Drop */}
                <div className="space-y-3">
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-5 h-5 text-green-500" />
                    <Input
                      placeholder="Pickup Location"
                      value={pickup}
                      onChange={(e) => setPickup(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-5 h-5 text-red-500" />
                    <Input
                      placeholder="Drop Location"
                      value={drop}
                      onChange={(e) => setDrop(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                {/* Date & Time */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <Input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="pl-10"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div className="relative">
                    <Clock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <Input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                {/* Vehicle Type */}
                <Select value={vehicleType} onValueChange={setVehicleType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Vehicle" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sedan">
                      <div className="flex items-center gap-2">
                        <Car className="w-4 h-4" /> Sedan (4 Seats)
                      </div>
                    </SelectItem>
                    <SelectItem value="suv">
                      <div className="flex items-center gap-2">
                        <Car className="w-4 h-4" /> SUV (7 Seats)
                      </div>
                    </SelectItem>
                    <SelectItem value="luxury">
                      <div className="flex items-center gap-2">
                        <Car className="w-4 h-4" /> Luxury (4 Seats)
                      </div>
                    </SelectItem>
                    <SelectItem value="tempo">
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4" /> Tempo (12 Seats)
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>

                {/* Price Estimate Display */}
                <AnimatePresence>
                  {priceEstimate && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-600">Estimated Fare</span>
                        <span className="text-3xl font-bold text-primary">₹{priceEstimate.estimatedFare}</span>
                      </div>
                      <div className="text-sm text-gray-500 space-y-1">
                        <div className="flex justify-between">
                          <span>Distance:</span>
                          <span>{priceEstimate.distance} km</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Base Fare:</span>
                          <span>₹{priceEstimate.baseFare}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Per KM Rate:</span>
                          <span>₹{priceEstimate.perKmRate}/km</span>
                        </div>
                        {priceEstimate.surgePricing > 1 && (
                          <div className="flex justify-between text-orange-600">
                            <span>Surge:</span>
                            <span>{priceEstimate.surgePricing}x</span>
                          </div>
                        )}
                      </div>
                      {!priceEstimate.routeFound && (
                        <p className="text-xs text-amber-600 mt-2">
                          * Price based on default rates. Actual fare may vary.
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
              <CardFooter className="flex gap-3">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={getEstimate}
                  disabled={loading}
                >
                  {loading ? 'Calculating...' : 'Get Estimate'}
                </Button>
                <Button 
                  className="flex-1"
                  onClick={() => {
                    if (!priceEstimate) {
                      toast.error('Please get an estimate first')
                      return
                    }
                    setShowBookingModal(true)
                  }}
                >
                  Book Now
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Booking Modal */}
      <BookingModal
        open={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        type="cab"
        bookingData={{
          pickup,
          drop,
          tripType,
          vehicleType,
          date,
          time,
          ...priceEstimate
        }}
        onSuccess={onBookingSuccess}
      />
    </section>
  )
}

// Booking Modal Component with Razorpay Payment
function BookingModal({ open, onClose, type, bookingData, onSuccess }) {
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('userToken')
    const userData = localStorage.getItem('userData')
    if (token && userData) {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      setCustomerName(parsedUser.name || '')
      setCustomerPhone(parsedUser.phone || '')
      setCustomerEmail(parsedUser.email || '')
    }
  }, [open])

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
    if (!customerName || !customerPhone) {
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
      // Load Razorpay script
      const scriptLoaded = await loadRazorpayScript()
      if (!scriptLoaded) {
        toast.error('Failed to load payment gateway')
        setLoading(false)
        return
      }

      // Calculate amount (in paise)
      const amount = (bookingData?.estimatedFare || bookingData?.totalPrice || bookingData?.pricePerDay || 1000) * 100

      // Create order
      const orderRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amount,
          bookingType: type
        })
      })

      const orderData = await orderRes.json()
      
      if (orderData.error) {
        if (orderData.requireLogin) {
          toast.error('Please login to continue')
          window.location.href = '/auth'
          return
        }
        toast.error(orderData.error)
        setLoading(false)
        return
      }

      // Open Razorpay checkout
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Voyage Travel',
        description: `${type.charAt(0).toUpperCase() + type.slice(1)} Booking`,
        order_id: orderData.orderId,
        handler: async function (response) {
          // Verify payment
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
                  type,
                  customerName,
                  customerPhone,
                  customerEmail,
                  ...bookingData
                }
              })
            })

            const verifyData = await verifyRes.json()
            
            if (verifyData.success) {
              toast.success('Payment successful! Booking confirmed.')
              onClose()
              setCustomerName('')
              setCustomerPhone('')
              setCustomerEmail('')
              if (onSuccess) onSuccess()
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
      toast.error('Payment failed. Please try again.')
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
              Please login to book your ride
            </DialogDescription>
          </DialogHeader>
          <div className="text-center py-6">
            <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 mb-6">You need to be logged in to make a booking</p>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <a href="/auth">
                <Button>Login / Sign Up</Button>
              </a>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  const totalAmount = bookingData?.estimatedFare || bookingData?.totalPrice || bookingData?.pricePerDay || 0

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Your Booking</DialogTitle>
          <DialogDescription>
            Review details and proceed to payment
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="name">Full Name *</Label>
            <div className="relative mt-1">
              <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                id="name"
                placeholder="Enter your name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>
          <div>
            <Label htmlFor="phone">Phone Number *</Label>
            <div className="relative mt-1">
              <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                id="phone"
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
            <Label htmlFor="email">Email (Optional)</Label>
            <div className="relative mt-1">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                id="email"
                type="email"
                placeholder="Enter email address"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Amount Summary */}
          <div className="bg-blue-50 rounded-lg p-4 mt-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Amount</span>
              <span className="text-2xl font-bold text-primary">₹{totalAmount.toLocaleString()}</span>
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

// Packages Section
function PackagesSection({ onBookingSuccess }) {
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedPackage, setSelectedPackage] = useState(null)
  const [showBookingModal, setShowBookingModal] = useState(false)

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

  return (
    <section id="packages" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <Badge variant="secondary" className="mb-4">Popular Destinations</Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Travel Packages</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Explore our handpicked travel packages designed for unforgettable experiences
          </p>
        </motion.div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-48 rounded-t-lg" />
                <div className="bg-white p-4 rounded-b-lg">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {packages.map((pkg) => (
              <motion.div key={pkg.id} variants={fadeInUp}>
                <Card className="overflow-hidden hover:shadow-xl transition-shadow h-full flex flex-col">
                  <div className="relative h-48 overflow-hidden">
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
                  <CardContent className="p-4 flex-1">
                    <h3 className="font-semibold text-lg mb-2">{pkg.title}</h3>
                    <p className="text-gray-500 text-sm mb-3 line-clamp-2">{pkg.description}</p>
                    <div className="flex items-center gap-1 text-amber-500 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                  </CardContent>
                  <CardFooter className="p-4 pt-0 flex items-center justify-between border-t mt-auto">
                    <div>
                      <span className="text-2xl font-bold text-primary">₹{pkg.price?.toLocaleString()}</span>
                      <span className="text-gray-500 text-sm">/person</span>
                    </div>
                    <Button 
                      size="sm"
                      onClick={() => {
                        setSelectedPackage(pkg)
                        setShowBookingModal(true)
                      }}
                    >
                      Book Now
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
        
        {/* View All Packages Button */}
        <div className="text-center mt-8">
          <a href="/packages">
            <Button variant="outline" size="lg" className="gap-2">
              View All Packages
              <ArrowRight className="w-4 h-4" />
            </Button>
          </a>
        </div>
      </div>

      {/* Package Booking Modal */}
      {selectedPackage && (
        <BookingModal
          open={showBookingModal}
          onClose={() => {
            setShowBookingModal(false)
            setSelectedPackage(null)
          }}
          type="package"
          bookingData={{
            packageId: selectedPackage.id,
            packageTitle: selectedPackage.title,
            totalPrice: selectedPackage.price,
            duration: selectedPackage.duration
          }}
          onSuccess={onBookingSuccess}
        />
      )}
    </section>
  )
}

// Fleet Section
function FleetSection({ onBookingSuccess }) {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedVehicle, setSelectedVehicle] = useState(null)
  const [showBookingModal, setShowBookingModal] = useState(false)

  useEffect(() => {
    fetchVehicles()
  }, [])

  const fetchVehicles = async () => {
    try {
      const res = await fetch('/api/vehicles?enabled=true')
      const data = await res.json()
      setVehicles(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Failed to fetch vehicles:', error)
    } finally {
      setLoading(false)
    }
  }

  const vehicleTypeLabels = {
    sedan: 'Sedan',
    suv: 'SUV',
    tempo: 'Tempo Traveller',
    bus: 'Bus',
    luxury: 'Luxury'
  }

  return (
    <section id="fleet" className="py-20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <Badge variant="secondary" className="mb-4">Our Fleet</Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Premium Vehicles</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Choose from our wide range of well-maintained vehicles for any occasion
          </p>
        </motion.div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-56 rounded-t-lg" />
                <div className="bg-white p-4 rounded-b-lg border">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {vehicles.map((vehicle) => (
              <motion.div key={vehicle.id} variants={fadeInUp}>
                <Card className="overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="relative h-56 overflow-hidden bg-gray-100">
                    <img
                      src={vehicle.images?.[0] || 'https://images.unsplash.com/photo-1580679568899-be51739ba2df'}
                      alt={vehicle.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                    <Badge className="absolute top-3 left-3 bg-primary">
                      {vehicleTypeLabels[vehicle.type] || vehicle.type}
                    </Badge>
                  </div>
                  <CardContent className="p-5">
                    <h3 className="font-semibold text-xl mb-2">{vehicle.name}</h3>
                    <p className="text-gray-500 text-sm mb-4">{vehicle.description}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>{vehicle.seating} Seats</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Route className="w-4 h-4" />
                        <span>₹{vehicle.pricePerKm}/km</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t">
                      <div>
                        <span className="text-2xl font-bold text-primary">₹{vehicle.pricePerDay?.toLocaleString()}</span>
                        <span className="text-gray-500 text-sm">/day</span>
                      </div>
                      <Button
                        onClick={() => {
                          setSelectedVehicle(vehicle)
                          setShowBookingModal(true)
                        }}
                      >
                        Book Now
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
        
        {/* View All Fleet Button */}
        <div className="text-center mt-8">
          <a href="/fleet">
            <Button variant="outline" size="lg" className="gap-2">
              View All Fleet
              <ArrowRight className="w-4 h-4" />
            </Button>
          </a>
        </div>
      </div>

      {/* Fleet Booking Modal */}
      {selectedVehicle && (
        <BookingModal
          open={showBookingModal}
          onClose={() => {
            setShowBookingModal(false)
            setSelectedVehicle(null)
          }}
          type="fleet"
          bookingData={{
            vehicleId: selectedVehicle.id,
            vehicleName: selectedVehicle.name,
            vehicleType: selectedVehicle.type,
            pricePerDay: selectedVehicle.pricePerDay,
            pricePerKm: selectedVehicle.pricePerKm
          }}
          onSuccess={onBookingSuccess}
        />
      )}
    </section>
  )
}

// Why Choose Us Section
function WhyUsSection() {
  const features = [
    {
      icon: Shield,
      title: 'Safe & Secure',
      description: 'All our vehicles are sanitized and drivers are verified for your safety'
    },
    {
      icon: CreditCard,
      title: 'Best Prices',
      description: 'Transparent pricing with no hidden charges. Get the best deals guaranteed'
    },
    {
      icon: Headphones,
      title: '24/7 Support',
      description: 'Our support team is available round the clock to assist you'
    },
    {
      icon: Star,
      title: 'Premium Service',
      description: 'Experienced drivers and well-maintained vehicles for comfort'
    }
  ]

  return (
    <section id="why-us" className="py-20 bg-gradient-to-br from-primary to-blue-700 text-white">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <Badge variant="secondary" className="mb-4 bg-white/20 text-white">Why Voyage</Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose Us</h2>
          <p className="text-blue-100 max-w-2xl mx-auto">
            Experience the difference with Voyage Travel. We prioritize your comfort and safety.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {features.map((feature, index) => (
            <motion.div key={index} variants={fadeInUp}>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center hover:bg-white/20 transition-colors">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-blue-100 text-sm">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

// Footer Component
function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Navigation className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">Voyage</span>
            </div>
            <p className="text-sm">
              Your trusted travel partner for cabs, packages, and fleet rentals.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/packages" className="hover:text-white">Packages</a></li>
              <li><a href="/fleet" className="hover:text-white">Fleet</a></li>
              <li><a href="/blog" className="hover:text-white">Blog</a></li>
              <li><a href="/contact" className="hover:text-white">Contact</a></li>
              <li><a href="/why-us" className="hover:text-white">Why Us</a></li>
              <li><a href="/admin" className="hover:text-white">Admin Panel</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Services</h4>
            <ul className="space-y-2 text-sm">
              <li>Local Cabs</li>
              <li>Outstation Trips</li>
              <li>Airport Transfers</li>
              <li>Corporate Travel</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Contact</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                +1 234 567 890
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                info@voyage.travel
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 pt-8 text-center text-sm">
          <p>&copy; 2025 Voyage Travel. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

// Main App Component
export default function App() {
  const handleBookingSuccess = () => {
    // Could trigger confetti or other celebration
    console.log('Booking successful!')
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <HeroSection onBookingSuccess={handleBookingSuccess} />
        <PackagesSection onBookingSuccess={handleBookingSuccess} />
        <FleetSection onBookingSuccess={handleBookingSuccess} />
        <WhyUsSection />
      </main>
      <SiteFooter />
    </div>
  )
}
