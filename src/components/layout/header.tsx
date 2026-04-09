"use client";

import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState, useRef, useEffect } from "react";
import { Search, LogOut, Settings, ChevronDown } from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import Link from "next/link";

interface User {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

interface SearchResult {
  id: string;
  title: string;
  emoji: string;
  space: { name: string; key: string; id: string };
}

export function Header({ user }: { user: User }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query)}`
        );
        const data = await res.json();
        setResults(data);
        setShowDropdown(true);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="h-14 bg-[#0052CC] flex items-center px-4 gap-4 flex-shrink-0 z-10">
      {/* Search */}
      <div className="relative flex-1 max-w-lg" ref={searchRef}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-300" />
          <input
            type="text"
            placeholder="Search pages..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.length >= 2 && setShowDropdown(true)}
            className="w-full bg-blue-700 hover:bg-blue-600 focus:bg-white focus:text-gray-900 text-white placeholder-blue-300 focus:placeholder-gray-400 rounded-md py-2 pl-9 pr-4 text-sm outline-none transition-colors"
          />
        </div>

        {showDropdown && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-50">
            {searching ? (
              <div className="px-4 py-3 text-sm text-gray-500">
                Searching...
              </div>
            ) : results.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-500">
                No results for &quot;{query}&quot;
              </div>
            ) : (
              <ul>
                {results.map((r) => (
                  <li key={r.id}>
                    <Link
                      href={`/spaces/${r.space.id}/pages/${r.id}`}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                      onClick={() => {
                        setShowDropdown(false);
                        setQuery("");
                      }}
                    >
                      <span className="text-lg flex-shrink-0">{r.emoji}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {r.title}
                        </p>
                        <p className="text-xs text-gray-500">
                          {r.space.name}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* User menu */}
      <div className="relative" ref={userMenuRef}>
        <button
          onClick={() => setShowUserMenu((v) => !v)}
          className="flex items-center gap-2 hover:bg-blue-700 rounded-lg px-2 py-1.5 transition-colors"
        >
          {user.image ? (
            <img
              src={user.image}
              alt={user.name || ""}
              className="w-7 h-7 rounded-full"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-blue-300 flex items-center justify-center text-xs font-bold text-blue-900">
              {getInitials(user.name)}
            </div>
          )}
          <span className="text-sm text-white font-medium hidden sm:block max-w-[120px] truncate">
            {user.name}
          </span>
          <ChevronDown className="w-3 h-3 text-blue-300" />
        </button>

        {showUserMenu && (
          <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-50">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {user.name}
              </p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
            <ul className="py-1">
              <li>
                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    signOut({ callbackUrl: "/login" });
                  }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </li>
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
