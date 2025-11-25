import { NextResponse } from "next/server";
import { mysqlPool } from "@/utils/db";
import { requireAdmin } from "@/lib/auth-helpers";

// GET /api/books - Anyone can view (or add requireAuth() if you want login required)
export async function GET() {
  try {
    const promisePool = mysqlPool.promise();
    const [rows] = await promisePool.query(`SELECT * FROM books;`);
    return NextResponse.json(rows);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// POST /api/books -> Create a new book (ADMIN ONLY)
export async function POST(request) {
  // Check if user is admin
  const authCheck = await requireAdmin();
  if (authCheck.error) return authCheck.response;

  try {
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

    // Insert into books table
    const [result] = await promisePool.query(
      `INSERT INTO books (title, author, genre, published_year, rating, cover_image)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        title,
        author,
        genre,
        published_year ?? null,
        rating ?? null,
        cover_image ?? null
      ]
    );

    // Return newly created row
    const [rows] = await promisePool.query(
      `SELECT * FROM books WHERE id = ?`,
      [result.insertId]
    );

    return NextResponse.json(rows[0], { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}