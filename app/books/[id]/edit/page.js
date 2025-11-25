"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function EditBookPage() {
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState({
    title: "",
    author: "",
    genre: "",
    published_year: "",
    rating: "",
    cover_image: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      const res = await fetch(`/api/books/${id}`);
      const data = await res.json();
      if (res.ok) {
        setForm({
          title: data.title ?? "",
          author: data.author ?? "",
          genre: data.genre ?? "",
          published_year: data.published_year ?? "",
          rating: data.rating ?? "",
          cover_image: data.cover_image ?? "",
        });
      } else {
        setError(data?.error || "Not found");
      }
      setLoading(false);
    })();
  }, [id]);

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const res = await fetch(`/api/books/${id}`, {
        method: "PUT",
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
      if (!res.ok) throw new Error(data?.error || "Update failed");
      router.push(`/books/${id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div>Loading...</div>;

  return (
    <div style={{ maxWidth: 640, margin: "24px auto" }}>
      <h1>Edit Book</h1>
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
        <button disabled={saving}>
          {saving ? "Saving..." : "Save changes"}
        </button>
        {error && <div style={{ color: "crimson" }}>{error}</div>}
      </form>

      <p>
        <Link href={`/books/${id}`}>Cancel</Link>
      </p>
    </div>
  );
}
