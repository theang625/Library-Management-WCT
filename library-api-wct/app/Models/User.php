<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    use HasFactory;

    // Your users table only has created_at, so disable updated_at
    const UPDATED_AT = null;

    protected $fillable = [
        'name',
        'email',
        'phone',
    ];

    public function borrowings()
    {
        return $this->hasMany(Borrowing::class);
    }
}
