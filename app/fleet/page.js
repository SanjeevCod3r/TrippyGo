'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { toast } from 'sonner'
import SiteHeader from '@/components/site-header'
import SiteFooter from '@/components/site-footer'
import { 
  Navigation, Car, Users, Route, Phone, Mail, User,
  ArrowLeft, Calendar, Search, CreditCard, Truck, Bus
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
            <a href="/packages" className="text-gray-600 hover:text-primary transition-colors">Packages</a>
            <a href="/fleet" className="text-primary font-medium">Fleet</a>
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

// Fleet Booking Modal with Payment
function FleetBookingModal({ open, onClose, vehicle, onSuccess }) {
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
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

  const calculateDays = () => {
    if (!startDate || !endDate) return 1
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24))
    return diff > 0 ? diff : 1
  }

  const totalAmount = (vehicle?.pricePerDay || 0) * calculateDays()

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
    if (!customerName || !customerPhone || !startDate) {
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
          bookingType: 'fleet'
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
        description: `Fleet Booking - ${vehicle?.name}`,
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
                  type: 'fleet',
                  customerName,
                  customerPhone,
                  customerEmail,
                  vehicleId: vehicle?.id,
                  vehicleName: vehicle?.name,
                  vehicleType: vehicle?.type,
                  pricePerDay: vehicle?.pricePerDay,
                  startDate,
                  endDate,
                  days: calculateDays(),
                  totalPrice: totalAmount
                }
              })
            })

            const verifyData = await verifyRes.json()
            
            if (verifyData.success) {
              toast.success('Payment successful! Vehicle booked.')
              onClose()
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
              Please login to book a vehicle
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

  if (!vehicle) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Book {vehicle.name}</DialogTitle>
          <DialogDescription>
            {vehicle.type} - {vehicle.seating} Seats
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Start Date *</Label>
              <div className="relative mt-1">
                <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="pl-10"
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
            </div>
            <div>
              <Label>End Date</Label>
              <div className="relative mt-1">
                <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="pl-10"
                  min={startDate || new Date().toISOString().split('T')[0]}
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
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Price per day</span>
              <span>₹{vehicle.pricePerDay?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Number of days</span>
              <span>x {calculateDays()}</span>
            </div>
            <div className="border-t mt-2 pt-2 flex justify-between items-center font-bold">
              <span>Total</span>
              <span className="text-primary text-xl">₹{totalAmount.toLocaleString()}</span>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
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

export default function FleetPage() {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')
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

  const filteredVehicles = vehicles.filter(vehicle => {
    const matchesSearch = vehicle.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vehicle.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === 'all' || vehicle.type === filterType
    return matchesSearch && matchesType
  })

  const vehicleTypeLabels = {
    sedan: 'Sedan',
    suv: 'SUV',
    tempo: 'Tempo Traveller',
    bus: 'Bus',
    luxury: 'Luxury'
  }

  const vehicleTypeIcons = {
    sedan: Car,
    suv: Car,
    tempo: Truck,
    bus: Bus,
    luxury: Car
  }

  const handleBook = (vehicle) => {
    setSelectedVehicle(vehicle)
    setShowBookingModal(true)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SiteHeader />

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-orange-500 to-red-600 text-white py-16">
        <div className="container mx-auto px-4">
          <a href="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </a>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Fleet Vehicles</h1>
          <p className="text-xl text-orange-100 mb-8 max-w-2xl">
            Rent premium vehicles for your group travel, corporate events, or special occasions
          </p>

          {/* Search & Filter */}
          <div className="flex flex-col md:flex-row gap-4 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search vehicles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 bg-white text-gray-900 h-12"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full md:w-48 bg-white text-gray-900 h-12">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="sedan">Sedan</SelectItem>
                <SelectItem value="suv">SUV</SelectItem>
                <SelectItem value="tempo">Tempo Traveller</SelectItem>
                <SelectItem value="bus">Bus</SelectItem>
                <SelectItem value="luxury">Luxury</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Vehicles Grid */}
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
          ) : filteredVehicles.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg">No vehicles found</p>
            </div>
          ) : (
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filteredVehicles.map((vehicle) => {
                const TypeIcon = vehicleTypeIcons[vehicle.type] || Car
                return (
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
                        <p className="text-gray-500 text-sm mb-4 line-clamp-2">{vehicle.description}</p>
                        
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
                          <Button onClick={() => handleBook(vehicle)}>
                            Book Now
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
            </motion.div>
          )}
        </div>
      </section>

      {/* Booking Modal */}
      <FleetBookingModal
        open={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        vehicle={selectedVehicle}
        onSuccess={() => {
          setShowBookingModal(false)
          setSelectedVehicle(null)
        }}
      />
      <SiteFooter />
    </div>
  )
}
