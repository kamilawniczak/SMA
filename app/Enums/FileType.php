<?php

namespace App\Enums;

use App\Traits\EnumToArray;

/** @typescript **/
enum FileType: string
{
    use EnumToArray;
    case IMAGE = 'image';
    case VIDEO = 'video';
    case AUDIO = 'audio';
    case DOCUMENT = 'document';
    case OTHER = 'other';
}
