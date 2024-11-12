<?php

namespace Database\Seeders;

use App\Models\File;
use App\Models\Message;
use Illuminate\Database\Seeder;

class FileSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $messages = Message::all();

        foreach ($messages as $message) {
            $fileCount = rand(0, 3);

            File::factory()
                ->count($fileCount)
                ->make()
                ->each(function ($file) use ($message) {
                    $file->fileable_id = $message->id;
                    $file->fileable_type = Message::class;

                    $file->save();
                });
        }
    }
}
