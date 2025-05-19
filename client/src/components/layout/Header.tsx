import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";

const Header = () => {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Check if user is logged in from local storage
  const { data: user } = useQuery({
    queryKey: ['/api/users/current'],
    queryFn: () => {
      const storedUser = localStorage.getItem('user');
      return storedUser ? JSON.parse(storedUser) : null;
    },
  });

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-30">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <Link href="/">
              <a className="text-2xl font-bold">
                <span className="text-primary">Health</span>
                <span className="text-secondary">Share</span>
              </a>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/find-care">
              <a className={`hover:text-primary font-medium ${location === "/find-care" ? "text-primary" : "text-neutral-700"}`}>
                Find Care
              </a>
            </Link>
            <Link href="/compare-prices">
              <a className={`hover:text-primary font-medium ${location === "/compare-prices" ? "text-primary" : "text-neutral-700"}`}>
                Compare Prices
              </a>
            </Link>
            <Link href="/resources">
              <a className={`hover:text-primary font-medium ${location === "/resources" ? "text-primary" : "text-neutral-700"}`}>
                Resources
              </a>
            </Link>
          </nav>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <Link href="/profile">
                  <a className="hidden md:block text-neutral-700 hover:text-primary font-medium">My Profile</a>
                </Link>
                <Button
                  variant="outline"
                  className="hidden md:block"
                  onClick={handleLogout}
                >
                  Log Out
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <a className="hidden md:block text-neutral-700 hover:text-primary font-medium">Log In</a>
                </Link>
                <Link href="/signup">
                  <Button
                    variant="default"
                    className="hidden md:block"
                  >
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
            
            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-neutral-700 hover:text-primary"
              onClick={toggleMobileMenu}
              aria-label="Toggle mobile menu"
            >
              <i className="fas fa-bars text-xl"></i>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-2">
            <nav className="flex flex-col space-y-3">
              <Link href="/find-care">
                <a className="text-neutral-700 hover:text-primary font-medium py-2">Find Care</a>
              </Link>
              <Link href="/compare-prices">
                <a className="text-neutral-700 hover:text-primary font-medium py-2">Compare Prices</a>
              </Link>
              <Link href="/resources">
                <a className="text-neutral-700 hover:text-primary font-medium py-2">Resources</a>
              </Link>
              
              {user ? (
                <>
                  <Link href="/profile">
                    <a className="text-neutral-700 hover:text-primary font-medium py-2">My Profile</a>
                  </Link>
                  <Button
                    variant="outline"
                    className="justify-start px-0 hover:bg-transparent"
                    onClick={handleLogout}
                  >
                    Log Out
                  </Button>
                </>
              ) : (
                <div className="flex space-x-3 pt-2">
                  <Link href="/login">
                    <a className="block text-neutral-700 hover:text-primary font-medium py-2">Log In</a>
                  </Link>
                  <Link href="/signup">
                    <a className="block bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg font-medium transition-colors">
                      Sign Up
                    </a>
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
