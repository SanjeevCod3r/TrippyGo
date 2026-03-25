import { Navigation, Phone, Mail } from 'lucide-react'

export default function SiteFooter() {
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
            <p className="text-sm">Your trusted travel partner for cabs, packages, and fleet rentals.</p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/home" className="hover:text-white">
                  Home
                </a>
              </li>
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

