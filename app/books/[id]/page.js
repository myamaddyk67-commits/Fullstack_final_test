"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";

export default function BookPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    async function fetchBook() {
      const res = await fetch(`/api/books/${id}`);
      if (res.ok) {
        const data = await res.json();
        setBook(data);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data?.message || "Not found");
      }
      setLoading(false);
    }
    fetchBook();
  }, [id]);

  // Check if book is already in cart
  useEffect(() => {
    if (book) {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const isInCart = cart.some(item => item.id === book.id);
      setAddedToCart(isInCart);
    }
  }, [book]);

  async function onDelete() {
    if (!confirm("Delete this book? This cannot be undone.")) return;
    setDeleting(true);
    setError("");

    try {
      const res = await fetch(`/api/books/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 403) {
          throw new Error("You don't have permission to delete this book. Admin access required.");
        } else if (res.status === 401) {
          throw new Error("Please log in to delete books.");
        }
        throw new Error(data?.error || data?.message || "Delete failed");
      }
      router.push("/books");
    } catch (e) {
      setError(e.message);
    } finally {
      setDeleting(false);
    }
  }

  function handleAddToCart() {
    if (!book) return;

    // Get existing cart from localStorage
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    
    // Check if book is already in cart
    const existingItem = cart.find(item => item.id === book.id);
    
    if (existingItem) {
      // Increase quantity if already in cart
      existingItem.quantity = (existingItem.quantity || 1) + 1;
    } else {
      // Add new item to cart
      cart.push({
        id: book.id,
        title: book.title,
        author: book.author,
        cover_image: book.cover_image,
        price: book.price || 9.99, // Default price if not available
        quantity: 1
      });
    }

    // Save updated cart to localStorage
    localStorage.setItem("cart", JSON.stringify(cart));
    setAddedToCart(true);

    // Show success message (optional)
    alert(`"${book.title}" added to cart!`);
  }

  if (loading || status === "loading") {
    return (
      <div style={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        minHeight: "100vh",
        color: "white",
        fontSize: "1.2rem"
      }}>
        Loading...
      </div>
    );
  }

  if (!book) {
    return (
      <div style={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        minHeight: "100vh",
        color: "white",
        fontSize: "1.2rem"
      }}>
        {error || "Not found."}
      </div>
    );
  }

  return (
    <div style={{ 
      maxWidth: 900, 
      margin: "2rem auto", 
      padding: "2rem",
      background: "white",
      borderRadius: "20px",
      boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)"
    }}>
      <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
        {/* Book Cover */}
        <div style={{ flex: "0 0 300px" }}>
          {book.cover_image && (
            <img
              src={book.cover_image} 
              alt={book.title} 
              width={300}
              height={400}
              style={{ 
                width: "100%", 
                height: "auto",
                borderRadius: "12px",
                boxShadow: "0 8px 26px rgba(0,0,0,0.15)"
              }}
            />
          )}
        </div>

        {/* Book Details */}
        <div style={{ flex: "1", minWidth: "300px" }}>
          <h1 style={{ 
            fontSize: "2rem", 
            marginBottom: "0.5rem",
            color: "#1a202c"
          }}>
            {book.title}
          </h1>
          
          <h4 style={{ 
            fontSize: "1.2rem", 
            color: "#718096",
            marginBottom: "1.5rem"
          }}>
            by {book.author}
          </h4>
          
          <div style={{ 
            display: "flex", 
            flexDirection: "column", 
            gap: "0.75rem",
            marginBottom: "1.5rem"
          }}>
            <p style={{ margin: 0 }}>
              <strong style={{ color: "#4a5568" }}>Genre:</strong> 
              <span style={{ marginLeft: "0.5rem", color: "#718096" }}>
                {book.genre || "N/A"}
              </span>
            </p>
            <p style={{ margin: 0 }}>
              <strong style={{ color: "#4a5568" }}>Published:</strong> 
              <span style={{ marginLeft: "0.5rem", color: "#718096" }}>
                {book.published_year || "N/A"}
              </span>
            </p>
            <p style={{ margin: 0 }}>
              <strong style={{ color: "#4a5568" }}>Rating:</strong> 
              <span style={{ marginLeft: "0.5rem", color: "#718096" }}>
                {book.rating || "N/A"} ⭐
              </span>
            </p>
            <p style={{ margin: 0 }}>
              <strong style={{ color: "#4a5568" }}>Price:</strong> 
              <span style={{ 
                marginLeft: "0.5rem", 
                color: "#667eea",
                fontSize: "1.5rem",
                fontWeight: "bold"
              }}>
                ${book.price || "9.99"}
              </span>
            </p>
          </div>

          {/* Action Buttons */}
          <div style={{ 
            display: "flex", 
            gap: 12, 
            marginTop: 20, 
            flexWrap: "wrap" 
          }}>
            {/* Add to Cart button - Always visible to users */}
            {session?.user && (
              <button 
                onClick={handleAddToCart}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: addedToCart 
                    ? "linear-gradient(135deg, #48bb78 0%, #38a169 100%)"
                    : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "10px",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "1rem",
                  transition: "all 0.3s ease",
                  boxShadow: "0 4px 15px rgba(102, 126, 234, 0.3)"
                }}
                onMouseOver={(e) => e.target.style.transform = "translateY(-2px)"}
                onMouseOut={(e) => e.target.style.transform = "translateY(0)"}
              >
                {addedToCart ? "✓ Added to Cart" : "🛒 Add to Cart"}
              </button>
            )}

            {/* Edit button - Only visible to admins */}
            {isAdmin && (
              <Link 
                href={`/books/${id}/edit`}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: "linear-gradient(135deg, #4299e1 0%, #3182ce 100%)",
                  color: "white",
                  textDecoration: "none",
                  borderRadius: "10px",
                  fontWeight: "600",
                  transition: "all 0.3s ease",
                  display: "inline-block",
                  boxShadow: "0 4px 15px rgba(66, 153, 225, 0.3)"
                }}
              >
                ✏️ Edit
              </Link>
            )}
            
            {/* Delete button - Only visible to admins */}
            {isAdmin && (
              <button 
                onClick={onDelete} 
                disabled={deleting}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: deleting 
                    ? "#999" 
                    : "linear-gradient(135deg, #f56565 0%, #e53e3e 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "10px",
                  cursor: deleting ? "not-allowed" : "pointer",
                  fontWeight: "600",
                  transition: "all 0.3s ease",
                  boxShadow: deleting ? "none" : "0 4px 15px rgba(245, 101, 101, 0.3)"
                }}
              >
                {deleting ? "Deleting..." : "🗑️ Delete"}
              </button>
            )}
            
            {/* Back button - Always visible */}
            <Link 
              href="/books"
              style={{
                padding: "0.75rem 1.5rem",
                background: "rgba(113, 128, 150, 0.1)",
                color: "#718096",
                textDecoration: "none",
                borderRadius: "10px",
                fontWeight: "600",
                border: "2px solid #e2e8f0",
                transition: "all 0.3s ease",
                display: "inline-block"
              }}
            >
              ← Back to Books
            </Link>
          </div>
        </div>
      </div>

      {error && (
        <div style={{ 
          color: "white", 
          background: "linear-gradient(135deg, #f56565 0%, #e53e3e 100%)",
          padding: "1rem",
          borderRadius: "10px",
          marginTop: 20,
          boxShadow: "0 4px 15px rgba(245, 101, 101, 0.3)"
        }}>
          ⚠️ {error}
        </div>
      )}
    </div>
  );
}