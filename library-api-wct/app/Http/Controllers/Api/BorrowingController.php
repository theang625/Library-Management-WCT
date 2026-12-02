<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\Borrowing;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BorrowingController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return response()->json(
            Borrowing::with(['user', 'book'])->orderByDesc('id')->get()
        );
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'book_id' => 'required|exists:books,id',
            'borrowed_date' => 'nullable|date',
            'due_date' => 'required|date',
            'status' => 'nullable|string|max:50',
        ]);

        return DB::transaction(function () use ($validated) {
            $book = Book::lockForUpdate()->findOrFail($validated['book_id']);

            if ($book->available_copies < 1) {
                return response()->json(['message' => 'No copies available'], 422);
            }

            $book->decrement('available_copies');

            $borrowing = Borrowing::create([
                'user_id' => $validated['user_id'],
                'book_id' => $validated['book_id'],
                'borrowed_date' => $validated['borrowed_date'] ?? now(),
                'due_date' => $validated['due_date'],
                'status' => $validated['status'] ?? 'borrowed',
            ]);

            return response()->json($borrowing->load(['user', 'book']), 201);
        });
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Borrowing $borrowing)
    {
        $validated = $request->validate([
            'due_date' => 'sometimes|required|date',
            'returned_date' => 'nullable|date',
            'status' => 'sometimes|required|string|max:50',
        ]);

        return DB::transaction(function () use ($request, $validated, $borrowing) {
            $wasReturned = $borrowing->status === 'returned';
            $nowReturning = ($validated['status'] ?? null) === 'returned'
                || ($request->filled('returned_date') && !$wasReturned);

            if (!$wasReturned && $nowReturning) {
                $validated['status'] = 'returned';
                $validated['returned_date'] = $validated['returned_date'] ?? now();
                $borrowing->book()->increment('available_copies');
            }

            $borrowing->update($validated);
            return response()->json($borrowing->load(['user', 'book']));
        });
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Borrowing $borrowing)
    {
        $borrowing->delete();
        return response()->json(['message' => 'Borrowing deleted']);
    }
}
