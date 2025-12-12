"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";

export default function Header() {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    window.location.href = "/";
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (!event.target.closest(".user-menu")) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="bg-white border-b border-[#e5e5e5]">
      <div className="px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-8">
            <Link
              href="/dashboard"
              className="text-lg font-bold text-[#1a1a1a]"
            >
              ticktock
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link
                href="/dashboard"
                className="text-sm text-[#666] hover:text-[#1a1a1a]"
              >
                Timesheets
              </Link>
            </nav>
          </div>

          <div className="hidden md:block relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 text-sm text-[#1a1a1a] hover:text-[#666]"
            >
              <span>User</span>
              <ChevronDown size={14} className="text-[#999]" />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 top-full mt-2 bg-white border border-[#e5e5e5] rounded-lg shadow-lg py-1 z-50 min-w-[150px] user-menu">
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2 text-left text-sm text-[#ef4444] hover:bg-[#f5f5f5]"
                >
                  Logout
                </button>
              </div>
            )}
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-[#666] hover:text-[#1a1a1a]"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#e5e5e5] py-4">
            <nav className="space-y-2">
              <Link
                href="/timesheets"
                className="block px-2 py-2 text-sm text-[#666] hover:text-[#1a1a1a] hover:bg-[#f5f5f5] rounded"
              >
                Timesheets
              </Link>
            </nav>
            <div className="mt-4 pt-4 border-t border-[#e5e5e5]">
              <div className="px-2 py-2 text-sm font-medium text-[#1a1a1a]">
                User
              </div>
              <button
                onClick={handleLogout}
                className="block w-full text-left px-2 py-2 text-sm text-[#ef4444] hover:bg-[#f5f5f5] rounded"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
