import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Crown, 
  BarChart3, 
  Rss, 
  Scissors, 
  Calendar, 
  Star,
  Settings,
  HelpCircle,
  Shield,
  Phone,
  Home,
  MapPin
} from "lucide-react";

export default function Profile() {
  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="font-semibold text-lg text-gray-900">Profile</h1>
      </div>

      <div className="px-6 py-6">
        {/* Business Profile Section */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-4">Business Profile</h3>
          
          {/* Business Image Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-2">Business Image</label>
            <div className="w-full h-32 bg-gray-700 rounded-xl flex items-center justify-center text-white relative overflow-hidden">
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl font-bold text-gray-300 mb-2">BA</div>
                  <span className="text-sm">Tap to Change Image</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">Default image will be used if none is uploaded</p>
          </div>

          {/* Business Details */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-1">Business Name *</label>
              <input 
                type="text" 
                defaultValue="BarberShop" 
                className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-primary focus:border-transparent" 
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-1">Physical Address</label>
              <input 
                type="text" 
                defaultValue="9726 sw ave 1" 
                className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-primary focus:border-transparent" 
              />
            </div>

            {/* Home Services Toggle */}
            <div className="flex items-center justify-between py-4">
              <div className="flex items-center space-x-3">
                <Home className="text-primary w-5 h-5" />
                <span className="font-medium text-gray-900">Offer home services</span>
              </div>
              <div className="relative">
                <input type="checkbox" className="sr-only" defaultChecked />
                <div className="w-12 h-6 bg-primary rounded-full shadow-inner"></div>
                <div className="absolute w-6 h-6 bg-white rounded-full shadow transition-transform transform translate-x-6 top-0"></div>
              </div>
            </div>

            {/* Service Area */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Service Area</label>
              <div className="flex items-center space-x-2 text-gray-600 p-3 bg-gray-50 rounded-lg">
                <MapPin className="w-5 h-5" />
                <span>1 state(s), 1 county(ies)</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">Service area can be configured during setup</p>
            </div>
          </div>
        </div>

        {/* Provider Panel */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-4">Panel de Proveedor</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <Crown className="text-primary w-5 h-5" />
                <span className="font-medium text-gray-900">Suscripción</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-500">Gratuito</span>
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <BarChart3 className="text-primary w-5 h-5" />
                <span className="font-medium text-gray-900">Dashboard</span>
              </div>
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <Rss className="text-primary w-5 h-5" />
                <span className="font-medium text-gray-900">Mi Feed</span>
              </div>
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Barber Configuration */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-4">Configuración de Barbero</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <Scissors className="text-primary w-5 h-5" />
                <span className="font-medium text-gray-900">Mis Servicios</span>
              </div>
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <Calendar className="text-primary w-5 h-5" />
                <span className="font-medium text-gray-900">Disponibilidad</span>
              </div>
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>

            <div className="flex items-center justify-between py-3">
              <span className="font-medium text-gray-900">Reseñas</span>
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Footer Links */}
        <div className="text-center space-y-3 text-sm text-gray-500">
          <div className="py-2">Términos de Servicio</div>
          <div className="py-2">Centro de Ayuda</div>
          <div className="py-2">Política de Privacidad</div>
          <div className="py-2">Contáctanos</div>
        </div>
      </div>
    </div>
  );
}
