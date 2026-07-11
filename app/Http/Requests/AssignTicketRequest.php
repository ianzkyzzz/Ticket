<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AssignTicketRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('assign', $this->route('ticket'));
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'main_technician_id' => ['nullable', Rule::exists('users', 'id')->where('role', 'technician')],
            'assisting_technician_ids' => ['array'],
            'assisting_technician_ids.*' => ['integer', Rule::exists('users', 'id')->where('role', 'technician')],
            'assigned_admin_id' => ['nullable', Rule::exists('users', 'id')->where('role', 'admin')],
        ];
    }
}
