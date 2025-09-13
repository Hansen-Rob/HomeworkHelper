import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { 
  FileText, 
  Upload, 
  ArrowRight, 
  MessageCircle, 
  Shield, 
  Clock, 
  Star,
  CheckCircle,
  Users,
  Award,
  DollarSign
} from 'lucide-react';

export default function Home() {
  // Safe navigation hook that handles missing Router context
  let navigate;
  try {
    navigate = useNavigate();
  } catch (error) {
    // Fallback navigation for when Router context is not available
    navigate = (path: string) => {
      if (typeof window !== 'undefined') {
        window.location.href = path;
      }
    };
  }

  const { user } = useAuth();

  const handleWhatsAppContact = () => {
    window.open('https://wa.me/16464441186?text=Hello, I need help with my assignment', '_blank');
  };

  const features = [
    {
      icon: Shield,
      title: "Secure & Confidential", 
      description: "Your assignments and personal information are completely secure with us."
    },
    {
      icon: Clock,
      title: "On-Time Delivery",
      description: "We guarantee delivery before your deadline, every time."
    },
    {
      icon: Star,
      title: "High Quality Work",
      description: "Professional writers with expertise in your subject area."
    },
    {
      icon: DollarSign,
      title: "Affordable Pricing",
      description: "Competitive rates with discounts for bulk orders and referrals."
    }
  ];

  const steps = [
    {
      number: 1,
      title: "Submit Assignment",
      description: "Upload your assignment details and requirements"
    },
    {
      number: 2,
      title: "Make Payment",
      description: "Secure payment via PayPal or contact us on WhatsApp"
    },
    {
      number: 3,
      title: "Get Your Work",
      description: "Download your completed assignment from your dashboard"
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-blue-600 mr-2" />
              <span className="text-xl font-bold text-gray-900">Student Assignment Help</span>
            </div>
            <div className="flex items-center space-x-4">
              {user ? (
                <Button onClick={() => navigate('/dashboard')}>
                  Go to Dashboard
                </Button>
              ) : (
                <>
                  <Button variant="outline" onClick={() => navigate('/auth')}>
                    Login
                  </Button>
                  <Button onClick={() => navigate('/auth')}>
                    Create Account
                  </Button>
                  <Button 
                    variant="secondary" 
                    onClick={handleWhatsAppContact}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    WhatsApp
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Get Your Assignments Done
            <span className="block text-yellow-300">Professionally</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
            Submit your academic assignments and receive high-quality completed work. 
            Secure, reliable, and with a referral discount system.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-white text-blue-600 hover:bg-gray-100"
              onClick={() => navigate(user ? '/submit-assignment' : '/auth')}
            >
              <Upload className="h-5 w-5 mr-2" />
              Submit Assignment
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-white text-white hover:bg-white hover:text-blue-600"
              onClick={() => navigate('/auth')}
            >
              Create Account
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
            <Button 
              size="lg" 
              className="bg-green-600 hover:bg-green-700 text-white border-2 border-green-600"
              onClick={handleWhatsAppContact}
            >
              <MessageCircle className="h-5 w-5 mr-2" />
              Contact WhatsApp
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Our Service?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We provide professional academic assistance with guaranteed quality and timely delivery
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 text-blue-600 mb-4">
                  <feature.icon className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">
              Simple steps to get your assignment completed
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-600 text-white text-xl font-bold mb-4">
                  {step.number}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Transparent Pricing
            </h2>
            <p className="text-xl text-gray-600">
              No hidden fees, clear pricing structure
            </p>
          </div>

          <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Essay Writing</h3>
              <div className="text-4xl font-bold text-blue-600 mb-2">$7<span className="text-lg text-gray-500">/page</span></div>
              <p className="text-gray-600 mb-6">Professional academic writing</p>
              
              <ul className="text-left space-y-3 mb-8">
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  <span>5+ pages: $0.50 discount per page</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  <span>10+ pages: $1.00 discount per page</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  <span>Referral discount: 50% off</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  <span>Technical assignments: Custom pricing</span>
                </li>
              </ul>

              <Button 
                className="w-full" 
                size="lg"
                onClick={() => navigate(user ? '/submit-assignment' : '/auth')}
              >
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Join thousands of students who trust us with their assignments
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-white text-blue-600 hover:bg-gray-100"
              onClick={() => navigate(user ? '/submit-assignment' : '/auth')}
            >
              <Upload className="h-5 w-5 mr-2" />
              Submit Your First Assignment
            </Button>
            <Button 
              size="lg" 
              className="bg-green-600 hover:bg-green-700 text-white border-2 border-white"
              onClick={handleWhatsAppContact}
            >
              <MessageCircle className="h-5 w-5 mr-2" />
              Contact Us on WhatsApp
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center mb-4">
                <FileText className="h-8 w-8 text-blue-400 mr-2" />
                <span className="text-xl font-bold">Student Assignment Help</span>
              </div>
              <p className="text-gray-400 mb-4">
                Professional academic assistance for students worldwide. 
                Secure, reliable, and affordable.
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Contact</h3>
              <div className="space-y-2 text-gray-400">
                <p>WhatsApp: +1 (646) 444-1186</p>
                <p>PayPal: hsnrobertp@gmail.com</p>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Services</h3>
              <div className="space-y-2 text-gray-400">
                <p>Essay Writing</p>
                <p>Research Papers</p>
                <p>Technical Assignments</p>
                <p>Custom Projects</p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Student Assignment Help. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}