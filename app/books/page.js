"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import "./page.css";
import Image from "next/image";

export default function Page() {
  const { data: session, status } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";
  
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  // UI state
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [sortBy, setSortBy] = useState("title-asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const dm = typeof window !== "undefined" && localStorage.getItem("dm");
    if (dm === "1") setDarkMode(true);

    async function fetchBooks() {
      try {
        const res = await fetch("/api/books");
        const data = await res.json();
        const arr = Array.isArray(data) ? data : (data?.books ?? []);
        setBooks(arr);
      } catch (err) {
        console.error("Failed to fetch books:", err);
        setBooks([]);
      } finally {
        setLoading(false);
      }
    }
    fetchBooks();
  }, []);

  const genres = useMemo(() => {
    const set = new Set();
    books.forEach((b) => {
      const g = b.genre || b.category || "Unknown";
      if (Array.isArray(g)) g.forEach((x) => set.add(x));
      else set.add(g);
    });
    return ["All", ...[...set].filter(Boolean).slice(0, 20)];
  }, [books]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return books.filter((b) => {
      const title = (b.title || "").toString().toLowerCase();
      const author = (b.author || "").toString().toLowerCase();
      const matchesSearch = !q || title.includes(q) || author.includes(q);

      if (selectedGenre && selectedGenre !== "All") {
        const g = b.genre || b.category || "";
        if (Array.isArray(g)) {
          if (!g.includes(selectedGenre)) return false;
        } else {
          if ((g || "").toString().toLowerCase() !== selectedGenre.toLowerCase())
            return false;
        }
      }

      return matchesSearch;
    });
  }, [books, search, selectedGenre]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    switch (sortBy) {
      case "title-asc":
        arr.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
        break;
      case "title-desc":
        arr.sort((a, b) => (b.title || "").localeCompare(a.title || ""));
        break;
      case "rating-desc":
        arr.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
        break;
      case "year-desc":
        arr.sort((a, b) => (Number(b.published_year) || 0) - (Number(a.published_year) || 0));
        break;
      default:
        break;
    }
    return arr;
  }, [filtered, sortBy]);

  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(1);
  }, [totalPages, currentPage]);

  const pageSlice = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return sorted.slice(start, start + perPage);
  }, [sorted, currentPage, perPage]);

  function safeCover(book) {
    return book.cover_image || book.cover || book.image || "/img/placeholder-cover.png";
  }

  function toggleDark() {
    const next = !darkMode;
    setDarkMode(next);
    if (typeof window !== "undefined") localStorage.setItem("dm", next ? "1" : "0");
  }

  async function handleLogout() {
    await signOut({ callbackUrl: "/login" });
  }

  if (loading || status === "loading") {
    return <div className={`page-container ${darkMode ? "dark" : ""}`}>Loading...</div>;
  }

  return (
    <div className={`page-container ${darkMode ? "dark" : ""}`}>
      <div className="top-row">
        <h1 className="page-title">Bookworms</h1>

        <div className="controls-right">
          <button
            className="dark-toggle"
            onClick={toggleDark}
            aria-pressed={darkMode}
            title="Toggle dark mode"
          >
            {darkMode ? "🌙 Dark" : "☀️ Light"}
          </button>
          
          {/* Show user info and role */}
          {session?.user && (
            <>
              <span className="user-info" style={{ marginRight: '1rem', color: 'white' }}>
                {session.user.email} {isAdmin && <strong>(Admin)</strong>}
              </span>
              
              <button
                className="logout-btn"
                onClick={handleLogout}
                title="Log out"
                style={{
                  padding: '0.5rem 1rem',
                  marginRight: '0.5rem',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  transition: 'all 0.3s ease'
                }}
              >
                🚪 Log Out
              </button>
            </>
          )}
          
          {/* Only show Create button for admins */}
          {isAdmin && (
            <Link href="/books/new" className="new-book-link">
              ➕ Create New
            </Link>
          )}
        </div>
      </div>

      <div className="controls">
        <div className="search-wrap">
          <input
            className="search-input"
            placeholder="Search by title or author..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Search books"
          />
        </div>

        <div className="selects">
          <label>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="title-asc">Title A → Z</option>
              <option value="title-desc">Title Z → A</option>
              <option value="rating-desc">Top Rated</option>
              <option value="year-desc">Newest</option>
            </select>
          </label>

          <label>
            <select
              value={perPage}
              onChange={(e) => {
                setPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              title="Items per page"
            >
              <option value={5}>5 / page</option>
              <option value={10}>10 / page</option>
              <option value={15}>15 / page</option>
              <option value={20}>20 / page</option>
            </select>
          </label>
        </div>
      </div>

      <div className="genre-row" role="toolbar" aria-label="Genre filters">
        {genres.map((g) => (
          <button
            key={g}
            className={`genre-btn ${selectedGenre === g ? "active" : ""}`}
            onClick={() => {
              setSelectedGenre(g);
              setCurrentPage(1);
            }}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="book-grid" role="list">
        {pageSlice.length === 0 ? (
          <div className="no-results">No books match your search.</div>
        ) : (
          pageSlice.map((item) => (
            <article className="book-card" key={item.id || item.title} role="listitem">
              <div className="cover-wrap">
                <Image 
                  src={safeCover(item)} 
                  alt={item.title || "Book cover"} 
                  width={180}
                  height={240}
                  style={{
                    width: "100%",
                    maxWidth: "180px",
                    height: "240px",
                    objectFit: "cover",
                    borderRadius: "10px",
                    boxShadow: "0 8px 26px rgba(11,12,15,0.08)"
                  }}
                  loading="lazy"
                  unoptimized={safeCover(item).startsWith('http')}
                />
              </div>

              <h3 className="book-title">{item.title}</h3>
              <p className="book-author">👤 {item.author || "Unknown"}</p>

              <div className="meta-row">
                <span className="book-genre">{item.genre || "—"}</span>
                <span className="book-year">{item.published_year || "—"}</span>
                <span className="book-rating">⭐ {item.rating ?? "—"}</span>
              </div>

              <div className="card-actions">
                <Link href={`/books/${item.id}`} className="read-more">Read</Link>
                <button
                  className="fav-btn"
                  title="Add to favorites"
                  onClick={() => alert(`Added "${item.title}" to favorites (demo)`)}>
                  ♡
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      <div className="pagination">
        <button
          className="page-btn"
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage === 1}
        >
          « Prev
        </button>

        <div className="page-numbers" aria-hidden>
          {Array.from({ length: totalPages }).map((_, i) => {
            const page = i + 1;
            if (totalPages > 8) {
              if (page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1) {
                return (
                  <button
                    key={page}
                    className={`page-num ${currentPage === page ? "active" : ""}`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                );
              }
              if (page === 2 && currentPage > 3) return <span key={page} className="dots">…</span>;
              if (page === totalPages - 1 && currentPage < totalPages - 2) return <span key={page} className="dots">…</span>;
              return null;
            }

            return (
              <button
                key={page}
                className={`page-num ${currentPage === page ? "active" : ""}`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            );
          })}
        </div>

        <button
          className="page-btn"
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={currentPage === totalPages}
        >
          Next »
        </button>
      </div>
    </div>
  );
}