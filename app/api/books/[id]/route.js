import { NextResponse } from "next/server";
import { mysqlPool } from "@/utils/db";
import { requireAdmin } from "@/lib/auth-helpers";

// GET /api/books/:id - Anyone can view (or add requireAuth() if needed)
export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const promisePool = mysqlPool.promise();

    const [rows] = await promisePool.query(
      `SELECT * FROM books WHERE id = ?;`,
      [id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { message: `Book with id ${id} not found` },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0]);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// PUT /api/books/:id  -> Update book (ADMIN ONLY)
export async function PUT(request, { params }) {
  // Check if user is admin
  const authCheck = await requireAdmin();
  if (authCheck.error) return authCheck.response;

  try {
    const { id } = await params;
    const body = await request.json();

    const { title, author, genre, published_year, rating, cover_image } = body;

    // Validate required fields
    if (!title || !author) {
      return NextResponse.json(
        { error: "Title and author are required" },
        { status: 400 }
      );
    }

    const promisePool = mysqlPool.promise();

    // Check if book exists
    const [exists] = await promisePool.query(
      `SELECT id FROM books WHERE id = ?`,
      [id]
    );
    if (exists.length === 0) {
      return NextResponse.json({ message: "Book not found" }, { status: 404 });
    }

    // Update book
    await promisePool.query(
      `UPDATE books
       SET title = ?, author = ?, genre = ?, published_year = ?, rating = ?, cover_image = ?
       WHERE id = ?`,
      [
        title,
        author,
        genre,
        published_year ?? null,
        rating ?? null,
        cover_image ?? null,
        id,
      ]
    );

    // Return updated row
    const [rows] = await promisePool.query(
      `SELECT * FROM books WHERE id = ?`,
      [id]
    );

    return NextResponse.json(rows[0]);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// DELETE /api/books/:id  -> Delete book (ADMIN ONLY)
export async function DELETE(_request, { params }) {
  // Check if user is admin
  const authCheck = await requireAdmin();
  if (authCheck.error) return authCheck.response;

  try {
    const { id } = await params;
    const promisePool = mysqlPool.promise();

    // Check if book exists
    const [exists] = await promisePool.query(
      `SELECT id FROM books WHERE id = ?`,
      [id]
    );
    if (exists.length === 0) {
      return NextResponse.json({ message: "Book not found" }, { status: 404 });
    }

    // Delete
    await promisePool.query(`DELETE FROM books WHERE id = ?`, [id]);

    return NextResponse.json({ message: "Book deleted successfully", ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}