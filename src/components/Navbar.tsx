import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { PageView } from '../types/eyewear';
import { BrandLogo } from './BrandLogo';

export function Navbar() {
  const { currentPage, cartCount, navigateTo } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{ label: string; page: PageView }> = [
    { label: 'Home', page: 'home' },
    { label: 'All Products', page: 'shop' },
    { label: 'Categories', page: 'categories' },
    { label: 'About Us', page: 'about' },
    { label: 'Contact', page: 'contact' },
    { label: 'My Account', page: 'account' },
  ];

  const handleNav = (page: PageView) => {
    setMobileMenuOpen(false);
    if (page === 'shop') {
      navigateTo('shop', { category: 'All' });
    } else {
      navigateTo(page);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-black/8">
      <div className="mx-auto flex h-16 sm:h-18 max-w-7xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Official Uploaded Company Logo */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          aria-label="Infinity Eyewear Home"
          className="inline-flex items-center shrink-0 cursor-pointer py-1 focus:outline-none"
        >
          <BrandLogo className="h-8 sm:h-10 lg:h-11 w-auto" priority />
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#3F3F46]"
        >
          {navItems.map((item) => {
            const isActive =
              currentPage === item.page ||
              (item.page === 'shop' && currentPage === 'product');
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`group relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#1D4ED8] font-semibold'
                    : 'text-[#27272A] hover:text-[#2563EB]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#2563EB] transition-transform duration-150 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Cart Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('cart')}
            aria-label={`Open shopping cart with ${cartCount} items`}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Cart</span>
            <span className="tabular-nums">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-black/10 p-2 text-[#111111] hover:bg-[#EFF6FF] min-h-[40px] min-w-[40px] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-black/8 bg-white px-4 py-3">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = currentPage === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNav(item.page)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium min-h-[44px] cursor-pointer ${
                    isActive
                      ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
                      : 'text-[#111111] hover:bg-[#EFF6FF]'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
