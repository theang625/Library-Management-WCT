<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Book;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class BookController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return response() -> json(Book::with('category')-> orderByDesc('id') -> get());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request -> validate([
            'title' => 'required|string|max:255',
            'author' => 'required|string|max:255',
            'isbn' => 'required|string|max:50|unique:books,isbn',
            'published_year' => 'nullable|integer|min:1000|max:2100',
            'total_copies' => 'required|integer|min:0',
            'available_copies' => 'required|integer|min:0|lte:total_copies',
            'category_id' => 'required|exists:categories,id',
        ]);

        $book = Book::create($validated);

        return response() -> json($book -> load('category'), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Book $book)
    {
        return response() -> json($book -> load('category'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Book $book)
    {
        $validated = $request -> validate([
           'title' => 'sometimes|required|string|max:255',
            'author' => 'sometimes|required|string|max:255',
            'isbn' => 'sometimes|required|string|max:50|unique:books,isbn,' . $book->id,
            'published_year' => 'nullable|integer|min:1000|max:2100',
            'total_copies' => 'sometimes|required|integer|min:0',
            'available_copies' => 'sometimes|required|integer|min:0',
            'category_id' => 'sometimes|required|exists:categories,id',
        ]);

        $book -> update($validated);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Book $book)
    {
        $book -> delete();

        return response() -> json(['message' => 'Book deleted successfully.']);
    }
}
