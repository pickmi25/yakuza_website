import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import NotificationBar from "./NotificationBar";
import menuIcon from "@/assets/menu-icon.svg";
import cartIcon from "@/assets/cart-icon.svg";
import profileIcon from "@/assets/profile-icon.svg";
import logo from "@/assets/logo.svg";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { X, ArrowUpRight } from "lucide-react";


const Header = () => {
  const { user } = useAuth();
  const { itemCount } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const navigationSchema = {
    "@context": "https://schema.org",
    "@type": "SiteNavigationElement",
    "name": "Main Navigation",
    "hasPart": [
      {
        "@type": "WebPage",
        "name": "Products",
        "url": "https://yakuzaev.vercel.app/products"
      },
      {
        "@type": "WebPage",
        "name": "Become a Dealer",
        "url": "https://yakuzaev.vercel.app/become-dealer"
      },
      {
        "@type": "WebPage",
        "name": "About Us",
        "url": "https://yakuzaev.vercel.app/about-us"
      },
      {
        "@type": "WebPage",
        "name": "Careers",
        "url": "https://yakuzaev.vercel.app/careers"
      },
      {
        "@type": "WebPage",
        "name": "Blogs",
        "url": "https://yakuzaev.vercel.app/blogs"
      },
      {
        "@type": "WebPage",
        "name": "Contact Us",
        "url": "https://yakuzaev.vercel.app/contact-us"
      }
    ]
  };
  const [isScrolled, setIsScrolled] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [featuredProduct, setFeaturedProduct] = useState<any>(null);
  
  // Routes where header should be transparent initially
  const transparentRoutes = ['/', '/products', '/become-dealer', '/about-us', '/careers', '/blogs'];
  const shouldBeTransparent = transparentRoutes.some(route => 
    location.pathname === route || location.pathname.startsWith('/products/')
  );
  
  // Show fixed header on scroll for transparent routes, always show for others
  const shouldShowFixedHeader = shouldBeTransparent ? isScrolled : true;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const { data, error } = await (supabase as any)
          .from('site_settings')
          .select('logo_url')
          .single();
        
        if (!error && data?.logo_url) {
          setLogoUrl(data.logo_url);
        }
      } catch (error) {
        console.error('Error fetching logo:', error);
      }
    };

    fetchLogo();
  }, []);

  useEffect(() => {
    const fetchFeaturedProduct = async () => {
      try {
        const { data, error } = await (supabase as any)
          .from('products')
          .select('id, name, price, image_url, feature1, feature2')
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();
        
        if (!error && data) {
          setFeaturedProduct(data);
        }
      } catch (error) {
        console.error('Error fetching featured product:', error);
      }
    };

    if (isMenuOpen) {
      fetchFeaturedProduct();
    }
  }, [isMenuOpen]);

  const handleCartClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault();
      navigate('/auth', { state: { showSignUp: true, from: location } });
    }
  };

  const handleMenuClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsMenuOpen(true);
  };


  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(navigationSchema),
        }}
      />
      <div className={`${isScrolled ? 'fixed' : 'absolute'} top-0 left-0 w-full z-50 transition-all duration-300`}>
        <NotificationBar />
        <nav className={`w-full p-[13px] transition-all duration-300 ${shouldShowFixedHeader ? 'bg-white shadow-sm' : 'bg-transparent'} ${isMenuOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
          <div className="relative h-8 w-full max-w-[1360px] mx-auto">
            {/* Logo */}
            <Link to="/" className="absolute left-0 top-0 px-4 py-2 h-8 flex items-center justify-center">
              <img src={logo} alt="Logo" className="h-8 w-auto object-contain" />
            </Link>
            
            {/* Navigation Menu - Desktop */}
            <div className="absolute left-1/2 top-2 -translate-x-1/2 hidden md:flex gap-9 items-center">
              <Link 
                to="/products" 
                className={`text-[14px] font-sans leading-normal hover:opacity-80 transition-all whitespace-nowrap ${
                  location.pathname === '/products' || location.pathname.startsWith('/products/') 
                    ? 'font-medium' 
                    : 'font-normal'
                } ${shouldShowFixedHeader ? 'text-gray-900' : 'text-white'}`}
              >
                Products
              </Link>
              <Link 
                to="/become-dealer" 
                className={`text-[14px] font-sans leading-normal hover:opacity-80 transition-all whitespace-nowrap ${
                  location.pathname === '/become-dealer' 
                    ? 'font-medium' 
                    : 'font-normal'
                } ${shouldShowFixedHeader ? 'text-gray-900' : 'text-white'}`}
              >
                Become a Dealer
              </Link>
              <Link 
                to="/about-us" 
                className={`text-[14px] font-sans leading-normal hover:opacity-80 transition-all whitespace-nowrap ${
                  location.pathname === '/about-us' 
                    ? 'font-medium' 
                    : 'font-normal'
                } ${shouldShowFixedHeader ? 'text-gray-900' : 'text-white'}`}
              >
                About Us
              </Link>
            </div>
            
            {/* Icons */}
            <div className="absolute right-0 top-1 flex gap-[15px] items-center">
              <Link to={user ? "/cart" : "/auth"} onClick={handleCartClick} state={{ showSignUp: true, from: location }}>
                <Button variant="ghost" size="icon" className={`relative h-auto p-1 transition-all ${shouldShowFixedHeader ? 'hover:bg-gray-100' : 'hover:bg-white/10'}`}>
                  <img src={cartIcon} alt="Cart" className={`w-[22px] h-[22px] ${shouldShowFixedHeader ? '[filter:brightness(0)]' : '[filter:brightness(0)_invert(1)]'}`} />
                  {itemCount > 0 && (
                    <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-black text-white">
                      {itemCount}
                    </Badge>
                  )}
                </Button>
              </Link>
              <Link to={user ? "/profile" : "/auth"} state={{ showSignUp: true, from: location }}>
                <Button variant="ghost" size="icon" className={`h-auto p-1 transition-all ${shouldShowFixedHeader ? 'hover:bg-gray-100' : 'hover:bg-white/10'}`}>
                  <img src={profileIcon} alt="Profile" className={`w-[22px] h-[22px] transition-all ${shouldShowFixedHeader ? 'invert' : ''}`} />
                </Button>
              </Link>
              <Button 
                variant="ghost" 
                size="icon" 
                className={`h-auto p-1 transition-all ${shouldShowFixedHeader ? 'hover:bg-gray-100' : 'hover:bg-white/10'}`}
                onClick={handleMenuClick}
              >
                <img src={menuIcon} alt="Menu" className={`w-[22px] h-[22px] transition-all ${shouldShowFixedHeader ? 'invert' : ''}`} />
              </Button>
            </div>
          </div>
        </nav>
      </div>

      {/* Half-Page Menu Dropdown */}
      {isMenuOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/50 z-[60] animate-fade-in"
            onClick={() => setIsMenuOpen(false)}
            style={{ top: 'var(--notification-bar-height, 40px)' }}
          />
          
          {/* Dropdown Menu */}
          <div 
            className="fixed left-0 right-0 bg-white z-[70] shadow-2xl animate-slide-in-from-top"
            style={{ 
              top: 'var(--notification-bar-height, 40px)',
              maxHeight: '60vh',
              overflowY: 'auto'
            }}
          >
            <div className="max-w-[1360px] mx-auto px-6 py-8">
              {/* Close Button */}
              <button
                onClick={() => setIsMenuOpen(false)}
                className="absolute top-6 right-6 p-2 hover:bg-gray-100 rounded-full transition-colors z-10"
              >
                <X className="w-6 h-6" />
              </button>

              {/* Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Featured Product Card */}
                {featuredProduct && (
                  <div className="relative bg-gradient-to-br from-gray-900 via-orange-900 to-orange-700 rounded-3xl p-6 overflow-hidden h-[400px] hidden lg:block">
                    <div className="relative z-10">
                      <h3 className="text-white text-3xl font-bold mb-3">{featuredProduct.name}</h3>
                      <p className="text-white/90 text-base mb-4">
                        {featuredProduct.feature1} | {featuredProduct.feature2}
                      </p>
                      <div className="mb-6">
                        <p className="text-white/80 text-sm mb-1">Starting Price</p>
                        <p className="text-white text-2xl font-bold">₹ {featuredProduct.price.toLocaleString()} <span className="text-base font-normal">/ Per Month</span></p>
                      </div>
                      <Link
                        to={`/products/${featuredProduct.slug}`}
                        onClick={() => setIsMenuOpen(false)}
                        className="inline-flex items-center gap-2 px-6 py-2.5 border-2 border-white text-white rounded-full hover:bg-white hover:text-gray-900 transition-colors text-sm"
                      >
                        Explore {featuredProduct.name}
                      </Link>
                    </div>
                    <button
                      className="absolute top-6 right-6 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
                      onClick={() => {
                        setIsMenuOpen(false);
                        navigate(`/products/${featuredProduct.slug}`);
                      }}
                    >
                      <ArrowUpRight className="w-5 h-5 text-white" />
                    </button>
                    {featuredProduct.image_url && (
                      <img
                        src={featuredProduct.image_url}
                        alt={featuredProduct.name}
                        className="absolute bottom-0 right-0 w-3/5 h-auto object-contain"
                      />
                    )}
                  </div>
                )}

                {/* Navigation Links */}
                <div className="grid grid-cols-3 gap-8 pt-4">
                  {/* Column 1 */}
                  <div className="space-y-3">
                    <Link
                      to="/products"
                      onClick={() => setIsMenuOpen(false)}
                      className="block text-gray-700 text-base hover:opacity-70 transition-opacity"
                    >
                      Products
                    </Link>
                    <Link
                      to="/careers"
                      onClick={() => setIsMenuOpen(false)}
                      className="block text-gray-700 text-base hover:opacity-70 transition-opacity"
                    >
                      Careers
                    </Link>
                  </div>

                  {/* Column 2 */}
                  <div className="space-y-3">
                    <Link
                      to="/become-dealer"
                      onClick={() => setIsMenuOpen(false)}
                      className="block text-gray-700 text-base hover:opacity-70 transition-opacity"
                    >
                      Become a Dealers
                    </Link>
                    <Link
                      to="/blogs"
                      onClick={() => setIsMenuOpen(false)}
                      className="block text-gray-700 text-base hover:opacity-70 transition-opacity"
                    >
                      Blogs
                    </Link>
                  </div>

                  {/* Column 3 */}
                  <div className="space-y-3">
                    <Link
                      to={user ? "/profile" : "/auth"}
                      onClick={() => setIsMenuOpen(false)}
                      className="block text-gray-700 text-base hover:opacity-70 transition-opacity"
                    >
                      Account
                    </Link>
                    <Link
                      to={user ? "/cart" : "/auth"}
                      onClick={() => setIsMenuOpen(false)}
                      className="block text-gray-700 text-base hover:opacity-70 transition-opacity"
                    >
                      Cart
                    </Link>
                    <Link
                      to="/contact-us"
                      onClick={() => setIsMenuOpen(false)}
                      className="block text-gray-700 text-base hover:opacity-70 transition-opacity"
                    >
                      Contact Us
                    </Link>
                  </div>
                </div>
              </div>

              {/* Footer Text */}
              <div className="mt-8 text-right">
                <p className="text-gray-300 text-base font-light">Join With YAKUZA Family</p>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default Header;