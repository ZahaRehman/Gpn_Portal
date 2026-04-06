
import { Button } from "@/components/ui/button";
import { Header } from "@/components/layout/Header";
import { LoginForm } from "@/components/auth/LoginForm";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUp, Building, CheckCircle, ExternalLink, HelpCircle, Shield, Upload } from "lucide-react";
import { partnerPortals } from "@/data/faqData";

const Index = () => {
  const navigate = useNavigate();
  
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const features = [
    {
      icon: Upload,
      title: "Automated Feeds",
      description: "Connect your CRM with our automated SFTP feeds for seamless property uploads."
    },
    {
      icon: Building,
      title: "Global Exposure",
      description: "Reach international buyers across REA Group's property portals worldwide."
    },
    {
      icon: Shield,
      title: "Secure Platform",
      description: "Enterprise-grade security protects your agency data and property listings."
    },
    {
      icon: CheckCircle,
      title: "Detailed Analytics",
      description: "Track performance with comprehensive analytics and reporting tools."
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <Header toggleSidebar={() => {}} isLoggedIn={false} />
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-6 animate-fade-in">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-rea-snowgun-50 text-rea-snowgun-700 text-sm mb-2">
                <span className="bg-rea-red h-2 w-2 rounded-full mr-2"></span>
                Global Property Network
              </div>
              
              <h1 className="text-4xl md:text-5xl font-bold text-rea-snowgun-800 leading-tight">
                Publish your properties to a <span className="text-rea-red">global audience</span>
              </h1>
              
              <p className="text-lg text-rea-snowgun-600 leading-relaxed">
                The REA GPN Publishing Portal connects international property agencies with millions of potential buyers worldwide through REA Group's network of property portals.
              </p>
              
              {/* Partner Portal Links */}
              <div className="pt-2">
                <p className="text-sm text-rea-snowgun-500 mb-3">Your listings will appear on:</p>
                <div className="flex flex-wrap gap-2">
                  {partnerPortals.map((portal) => (
                    <a
                      key={portal.name}
                      href={portal.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-rea-snowgun-50 border border-rea-snowgun-200 rounded-full text-xs text-rea-red hover:underline transition-colors"
                    >
                      {portal.name}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Button 
                  className="bg-rea-red hover:bg-rea-red/90 text-white font-medium px-6 py-6"
                  onClick={() => navigate("/faq")}
                >
                  Learn More
                  <HelpCircle className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="relative animate-fade-in">
              <div className="absolute inset-0 bg-gradient-to-r from-rea-red/20 to-blue-500/20 rounded-2xl transform rotate-3 scale-95 blur-xl opacity-30"></div>
              <div className="bg-white p-6 rounded-xl shadow-lg border border-rea-snowgun-100 relative z-10">
                <LoginForm />
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="py-20 bg-rea-snowgun-50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-rea-snowgun-800 mb-4">
              Streamlined Property Publishing
            </h2>
            <p className="text-rea-snowgun-600">
              Our platform offers powerful tools to help international property agencies manage and distribute their listings efficiently.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="bg-white p-6 rounded-xl border border-rea-snowgun-100 hover-float"
              >
                <div className="w-12 h-12 rounded-lg bg-rea-red/10 flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-rea-red" />
                </div>
                <h3 className="text-xl font-semibold text-rea-snowgun-800 mb-2">
                  {feature.title}
                </h3>
                <p className="text-rea-snowgun-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-r from-rea-snowgun-800 to-rea-snowgun-700 rounded-2xl overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="p-10 lg:p-16 flex flex-col justify-center">
                <h2 className="text-3xl font-bold text-white mb-4 leading-tight">
                  Ready to expand your property reach globally?
                </h2>
                <p className="text-rea-snowgun-200 mb-8">
                  Join the REA Global Property Network and connect with international buyers looking for properties like yours.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button className="bg-rea-red hover:bg-rea-red/90 text-white" onClick={scrollToTop}>
                    Get Started
                    <ArrowUp className="ml-2 h-4 w-4" />
                  </Button>
                  <Button 
                    variant="secondary" 
                    className="bg-white text-rea-snowgun-800 hover:bg-white/90"
                    onClick={() => navigate("/faq")}
                  >
                    FAQ
                    <HelpCircle className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="hidden lg:block relative">
                <img 
                  src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1000&auto=format&fit=crop" 
                  alt="Modern buildings" 
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-l from-transparent to-rea-snowgun-800/90"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-8 border-t border-rea-snowgun-100">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <img 
                src="/rea-group-logo.svg" 
                alt="REA Group Logo" 
                className="h-12 object-contain"
              />
            </div>
            <div className="text-rea-snowgun-500 text-sm">
              © {new Date().getFullYear()} REA Group Ltd. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
