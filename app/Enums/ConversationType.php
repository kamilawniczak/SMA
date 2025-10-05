<?php

namespace App\Enums;

use App\Traits\EnumToArray;

enum ConversationType: string
{
    use EnumToArray;
    case ONE_TO_ONE = 'one-to-one';
    case ONE_TO_MANY = 'one-to-many';
}
