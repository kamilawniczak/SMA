<?php

namespace App\Enums;

use App\Traits\EnumToArray;

/** @typescript **/
enum UserRole: string
{
    use EnumToArray;
    case ADMIN = 'admin';
    case USER = 'user';
}
