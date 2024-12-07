<?php

namespace App\Enums;

use App\Traits\EnumToArray;

enum MessageStatus: string
{
    use EnumToArray;

    case SENT = 'sent';
    case DELIVERED = 'delivered';
    case READ = 'read';
}
