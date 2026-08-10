"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
import { getBooks } from "@/lib/api/books";
import type { BookListItem } from "@/types/book";
import { CartIcon } from "./CartIcon";
import { UserMenu } from "./UserMenu";
import Image from "next/image";

const navLinks = [
  { href: "/books", label: "Books" },
  { href: "/categories", label: "Categories" },
];

export function Header() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<BookListItem[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const timeoutId = useRef<NodeJS.Timeout | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (timeoutId.current) {
      clearTimeout(timeoutId.current);
    }
    if (value.length < 2) {
      setSearchResults([]);
      return;
    }
    timeoutId.current = setTimeout(async () => {
      try {
        const data = await getBooks({ search: value, pageSize: 5 });
        setSearchResults(data.items);
      } catch (err) {
        console.error(err);
        setSearchResults([]);
      }
    }, 350);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/search?search=${encodeURIComponent(searchTerm.trim())}`);
    }
    if (timeoutId.current) {
      clearTimeout(timeoutId.current);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-surface-elevated/80 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-8">
          {/* Logo */}
          <Link href="/" className="shrink-0 flex items-center gap-2">
            <span className="font-serif text-xl font-bold text-ink tracking-tight">
              Folio
            </span>
            <span className="hidden sm:block w-px h-4 bg-border" />
            <span className="hidden sm:block text-xs text-ink-tertiary tracking-widest uppercase">
              Books
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Search */}
          <div className="flex-1  z-[9999]  max-w-sm block">
            <form className="relative" onSubmit={handleSubmit}>
              <input
                type="search"
                placeholder="Search books…"
                value={searchTerm}
                onChange={handleChange}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                className="w-full h-9 pl-3 pr-3 text-sm bg-surface-elevated border border-border rounded-md text-ink placeholder:text-ink-tertiary focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
              />
              {isFocused && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 w-full max-w-sm rounded-md border border-border  bg-surface-elevated shadow-lg  ">
                  {searchResults.slice(0, 4).map((book) => (
                    <Link
                      key={book.id}
                      href={`/books/${book.id}`}
                      className=" z-[9999] flex gap-4  px-4 py-2 text-sm text-ink hover:bg-surface-muted"
                    >
                      <div className="relative size-20">

                 
                      {book.coverImage ? (
                        <Image
                          src={book.coverImage}
                          width={80}
                          height={80}
                          className="rounded-md"
                          alt={book.title}
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-surface-muted rounded-md">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="35"
                            height="35"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1}
                            className="text-border-strong"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
                            />
                          </svg>
                        </div>
                      )}
     </div>
                      <div className="space-y-2 text-xl font-semibold flex flex-col">
                        {book.title}
                        <div className="text-lg font-normal">{book.genre}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </form>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            <CartIcon />
            <UserMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
