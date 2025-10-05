<?php

namespace App\Enums;

use App\Traits\EnumToArray;

enum UserSex: string
{
    use EnumToArray;
    case MALE = 'male';
    case FEMALE = 'female';
}
