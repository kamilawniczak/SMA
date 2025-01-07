<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class BaseResource extends JsonResource 
{
    protected $customData = [];

    public function withAdditionalData($data)
    {
        $this->customData = array_merge($this->customData, $data);
        return $this;
    }

    protected function getAdditionalData($key, $default = null)
    {
        return $this->customData[$key] ?? $default;
    }
}
