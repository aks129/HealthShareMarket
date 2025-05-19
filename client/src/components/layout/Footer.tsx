import { Link } from "wouter";

const Footer = () => {
  return (
    <footer className="bg-neutral-800 text-neutral-300 py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white text-xl font-bold mb-4">HealthShare</h3>
            <p className="mb-4">
              Making healthcare more accessible, transparent, and affordable for everyone.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-neutral-300 hover:text-white">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href="#" className="text-neutral-300 hover:text-white">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="#" className="text-neutral-300 hover:text-white">
                <i className="fab fa-instagram"></i>
              </a>
              <a href="#" className="text-neutral-300 hover:text-white">
                <i className="fab fa-linkedin-in"></i>
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">For Patients</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/find-care">
                  <a className="hover:text-white">Find Providers</a>
                </Link>
              </li>
              <li>
                <Link href="/compare-prices">
                  <a className="hover:text-white">Compare Prices</a>
                </Link>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Read Reviews
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Book Appointments
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Patient Support
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">For Providers</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="hover:text-white">
                  Join Network
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Provider Portal
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Pricing Tools
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Practice Resources
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Provider Support
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="hover:text-white">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Careers
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Press
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-neutral-700 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center">
          <p>&copy; {new Date().getFullYear()} HealthShare, Inc. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="text-neutral-400 hover:text-white text-sm">
              Privacy Policy
            </a>
            <a href="#" className="text-neutral-400 hover:text-white text-sm">
              Terms of Service
            </a>
            <a href="#" className="text-neutral-400 hover:text-white text-sm">
              Accessibility
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
