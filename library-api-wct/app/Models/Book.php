<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Book extends Model
{
    const UPDATED_AT = null;
    protected $fillable = [
        'title', 'author', 'isbn', 'published_year',
        'total_copies', 'available_copies', 'category_id',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function borrowings()
    {
        return $this->hasMany(Borrowing::class);
    }
}
