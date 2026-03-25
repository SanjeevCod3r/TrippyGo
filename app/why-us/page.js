'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Navigation,
  Shield,
  CreditCard,
  Headphones,
  Star,
  User,
  Menu,
  Phone,
  Mail,
} from 'lucide-react'
import SiteHeader from '@/components/site-header'
import SiteFooter from '@/components/site-footer'

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
}

function Header() {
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
            <a href="/why-us" className="text-primary font-medium">
              Why Us
            </a>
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
                <a href="/auth" className="text-gray-600 hover:text-primary transition-colors">
                  Login
                </a>
                <a href="/auth">
                  <Button size="sm">Sign Up</Button>
                </a>
              </>
            )}
          </div>

          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Open navigation menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t py-4">
            <nav className="flex flex-col gap-2">
              <a href="/home" className="px-4 py-2 text-gray-600 hover:bg-gray-50">
                Home
              </a>
              <a href="/packages" className="px-4 py-2 text-gray-600 hover:bg-gray-50">
                Packages
              </a>
              <a href="/fleet" className="px-4 py-2 text-gray-600 hover:bg-gray-50">
                Fleet
              </a>
              <a href="/blog" className="px-4 py-2 text-gray-600 hover:bg-gray-50">
                Blog
              </a>
              <a href="/why-us" className="px-4 py-2 text-primary font-medium hover:bg-gray-50">
                Why Us
              </a>

              <div className="border-t mt-2 pt-3">
                {user ? (
                  <>
                    <a href="/my-bookings" className="px-4 py-2 text-gray-600 hover:bg-gray-50">
                      My Bookings
                    </a>
                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 text-left text-red-600 hover:bg-gray-50"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <a href="/auth" className="px-4 py-2 text-gray-600 hover:bg-gray-50">
                      Login
                    </a>
                    <a href="/auth" className="px-4 py-2 text-primary font-medium hover:bg-gray-50">
                      Sign Up
                    </a>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}

function WhyUsSection() {
  const features = [
    {
      icon: Shield,
      title: 'Safe & Secure',
      description: 'All our vehicles are sanitized and drivers are verified for your safety',
    },
    {
      icon: CreditCard,
      title: 'Best Prices',
      description: 'Transparent pricing with no hidden charges. Get the best deals guaranteed',
    },
    {
      icon: Headphones,
      title: '24/7 Support',
      description: 'Our support team is available round the clock to assist you',
    },
    {
      icon: Star,
      title: 'Premium Service',
      description: 'Experienced drivers and well-maintained vehicles for comfort',
    },
  ]

  return (
    <section className="py-20 bg-gradient-to-br from-primary to-blue-700 text-white">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <Badge variant="secondary" className="mb-4 bg-white/20 text-white">
            Why Voyage
          </Badge>
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Why Choose Us</h1>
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

function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-12 mt-12">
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
              <li>
                <a href="/packages" className="hover:text-white">
                  Packages
                </a>
              </li>
              <li>
                <a href="/fleet" className="hover:text-white">
                  Fleet
                </a>
              </li>
              <li>
                <a href="/blog" className="hover:text-white">
                  Blog
                </a>
              </li>
              <li>
                <a href="/contact" className="hover:text-white">
                  Contact
                </a>
              </li>
              <li>
                <a href="/why-us" className="hover:text-white">
                  Why Us
                </a>
              </li>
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

export default function WhyUsPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <WhyUsSection />
      </main>
      <SiteFooter />
    </div>
  )
}

