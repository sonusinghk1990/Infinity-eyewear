import { Lock, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { COMPANY_INFO } from '../data/products';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { navigateTo, categories, settings } = useStore();

  return (
    <footer className="border-t border-black/8 bg-white text-[#111111]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand Identity */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              aria-label="Infinity Eyewear Home"
              className="inline-flex items-center cursor-pointer focus:outline-none"
            >
              <BrandLogo className="h-10 sm:h-12 w-auto" />
            </button>
            <p className="text-sm leading-relaxed text-[#52525B] max-w-xs">
              Exclusive home of <strong className="font-semibold text-[#111111]">SAND PETER</strong>{' '}
              optical spectacle frames in Italian acetate, Japanese titanium, and rimless designs.
            </p>
            <p className="text-xs text-[#71717A]">{COMPANY_INFO.hours}</p>
          </div>

          {/* Column 2: Dynamic Spectacle Frame Categories */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#111111]">
              Sand Peter Frame Styles
            </h3>
            <ul className="space-y-2 text-sm text-[#52525B]">
              {categories.map((category) => (
                <li key={category.id}>
                  <button
                    type="button"
                    onClick={() => navigateTo('shop', { category: category.name })}
                    className="hover:text-[#2563EB] transition-colors cursor-pointer text-left"
                  >
                    {category.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Navigation */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#111111]">Navigation</h3>
            <ul className="space-y-2 text-sm text-[#52525B]">
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('home')}
                  className="hover:text-[#2563EB] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('shop', { category: 'All' })}
                  className="hover:text-[#2563EB] transition-colors cursor-pointer"
                >
                  All Products
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('categories')}
                  className="hover:text-[#2563EB] transition-colors cursor-pointer"
                >
                  Categories
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('about')}
                  className="hover:text-[#2563EB] transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('contact')}
                  className="hover:text-[#2563EB] transition-colors cursor-pointer"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('account')}
                  className="hover:text-[#2563EB] transition-colors cursor-pointer"
                >
                  My Account
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('cart')}
                  className="hover:text-[#2563EB] transition-colors cursor-pointer"
                >
                  Shopping Cart
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact Details */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#111111]">
              Optical Concierge
            </h3>
            <ul className="space-y-3 text-sm text-[#52525B]">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#2563EB] mt-0.5" aria-hidden="true" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="hover:text-[#2563EB]">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                <a href={`mailto:${settings.email}`} className="hover:text-[#2563EB]">
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-black/8 pt-8 text-xs text-[#71717A]">
          <p>
            © {new Date().getFullYear()} Infinity Eyewear · Exclusive Retail Partner of Sand Peter Spectacle Frames.
          </p>
          <div className="flex items-center gap-5">
            <span>Free Express Delivery above ₹{settings.freeShippingThreshold.toLocaleString('en-IN')}.</span>
            <button
              type="button"
              onClick={() => navigateTo('admin-login')}
              className="inline-flex items-center gap-1 text-[#52525B] hover:text-[#2563EB] font-medium cursor-pointer"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
