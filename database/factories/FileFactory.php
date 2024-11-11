<?php

namespace Database\Factories;

use App\Models\File;
use App\Enums\FileType;
use Illuminate\Database\Eloquent\Factories\Factory;

class FileFactory extends Factory
{

    /**
     * Define the model's default state.
     */
    public function definition(): array
    {
        $fileType = $this->faker->randomElement(FileType::cases());

        switch ($fileType) {
            case FileType::IMAGE:
                $name = $this->faker->word . '.jpg';
                $path = 'public/images/' . $name;
                $mime = 'image/jpeg';
                $size = $this->faker->numberBetween(10000, 500000); // Size in bytes
                break;
            case FileType::DOCUMENT:
                $name = $this->faker->word . '.pdf';
                $path = 'public/documents/' . $name;
                $mime = 'application/pdf';
                $size = $this->faker->numberBetween(10000, 500000);
                break;
            case FileType::AUDIO:
                $name = $this->faker->word . '.mp3';
                $path = 'public/audios/' . $name;
                $mime = 'audio/mpeg';
                $size = $this->faker->numberBetween(10000, 5000000);
                break;
            case FileType::VIDEO:
                $name = $this->faker->word . '.mp4';
                $path = 'public/videos/' . $name;
                $mime = 'video/mp4';
                $size = $this->faker->numberBetween(100000, 50000000);
                break;
            default:
                $name = $this->faker->word . '.txt';
                $path = 'public/files/' . $name;
                $mime = 'text/plain';
                $size = $this->faker->numberBetween(1000, 10000);
                break;
        }

        return [
            'name'           => $name,            
            'path'           => $path,            
            'size'           => $size,
            'mime'           => $mime,
            'type'           => $fileType->value, 
            'fileable_id'    => null,             
            'fileable_type'  => null,             
        ];
    }
}
