"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NewBookPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    title: "",
    author: "",
    genre: "",
    published_year: "",
    rating: "",
    cover_image: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          published_year: form.published_year
            ? Number(form.published_year)
            : null,
          rating: form.rating ? Number(form.rating) : null,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Create failed");

      router.push(`/books/${data.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ maxWidth: 640, margin: "24px auto" }}>
      <h1>Create Book</h1>
      <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
        <input
          name="title"
          placeholder="Title"
          value={form.title}
          onChange={onChange}
          required
        />
        <input
          name="author"
          placeholder="Author"
          value={form.author}
          onChange={onChange}
          required
        />
        <input
          name="genre"
          placeholder="Genre"
          value={form.genre}
          onChange={onChange}
        />
        <input
          name="published_year"
          placeholder="Published Year"
          value={form.published_year}
          onChange={onChange}
        />
        <input
          name="rating"
          placeholder="Rating"
          value={form.rating}
          onChange={onChange}
          step="0.1"
        />
        <input
          name="cover_image"
          placeholder="Cover Image URL"
          value={form.cover_image}
          onChange={onChange}
        />
        <button disabled={saving}>{saving ? "Saving..." : "Create"}</button>
        {error && <div style={{ color: "crimson" }}>{error}</div>}
      </form>
      <p>
        <Link href="/books">Back</Link>
      </p>
    </div>
  );
}
