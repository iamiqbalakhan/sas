<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\FormSubmission;
use App\Models\LabTest;
use App\Models\Package;
use App\Models\TestBooking;
use App\Mail\BookingNotifier;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

/**
 * Public form endpoints (contact, appointment, lab-test booking).
 * Prices are always looked up on the server; amounts sent by the browser are ignored.
 */
class SubmissionController extends Controller
{
    private const TZ = 'Asia/Dubai';

    public function contact(Request $request): JsonResponse
    {
        $data = $this->validate($request, [
            'name' => 'required|string|max:120',
            'email' => 'required|email:rfc|max:254',
            'phone' => 'required|string|max:40',
            'service' => 'required|string|max:160',
            'message' => 'required|string|max:5000',
        ], [
            'name.required' => 'Full name is required',
            'email.required' => 'Email address is required',
            'email.email' => 'Please enter a valid email address',
            'phone.required' => 'Phone number is required',
            'service.required' => 'Please select a service',
            'message.required' => 'Message is required',
        ]);

        if ($this->isBot($request)) {
            return ApiResponse::ok(['id' => (string) str()->uuid()], null, 'Your message has been submitted successfully', 201);
        }

        $submission = FormSubmission::create([
            'type' => 'contact',
            'name' => trim($data['name']),
            'email' => strtolower(trim($data['email'])),
            'phone' => trim($data['phone']),
            'service' => trim($data['service']),
            'message' => trim($data['message']),
            'status' => 'unread',
        ]);

        dispatch(fn () => app(\App\Services\TeleCrm::class)->sync($submission))->afterResponse();

        return ApiResponse::ok(['id' => $submission->id], null, 'Your message has been submitted successfully', 201);
    }

    /**
     * Quick lead: name + phone from the WhatsApp micro-form or the timed pop-up.
     * Saved as a form submission (type "whatsapp" or "popup") and sent to TeleCRM like the contact form.
     */
    public function lead(Request $request): JsonResponse
    {
        // The website may send JSON as text/plain (no CORS preflight, works with fetch keepalive).
        if (! $request->isJson() && ($raw = json_decode($request->getContent(), true)) && is_array($raw)) {
            $request->merge($raw);
        }

        $data = $this->validate($request, [
            'name' => 'required|string|min:2|max:120',
            'phone' => ['required', 'string', 'max:40', 'regex:/^[+\d][\d\s()-]{6,}$/'],
            'source' => 'required|in:'.implode(',', FormSubmission::QUICK_LEAD_TYPES),
            'service' => 'nullable|string|max:160',
            'message' => 'nullable|string|max:1000',
            'page' => 'nullable|string|max:500',
            'utm' => 'nullable|array',
            'utm.*' => 'nullable|string|max:200',
        ], [
            'name.required' => 'Please enter your name',
            'name.min' => 'Please enter your name',
            'phone.required' => 'Please enter your phone number',
            'phone.regex' => 'Please enter a valid phone number',
            'source.*' => 'Invalid lead source',
        ]);

        if ($this->isBot($request)) {
            return ApiResponse::ok(['id' => (string) str()->uuid()], null, 'Thank you! Our care team will contact you shortly.', 201);
        }

        $utm = collect($data['utm'] ?? [])->only(['source', 'medium', 'campaign', 'term', 'content', 'gclid', 'fbclid'])->filter()->all();

        $submission = FormSubmission::create([
            'type' => $data['source'],
            'name' => trim($data['name']),
            'phone' => trim($data['phone']),
            'service' => filled($data['service'] ?? null) ? trim($data['service']) : null,
            'message' => filled($data['message'] ?? null) ? trim($data['message']) : null,
            'data' => array_filter(['page' => $data['page'] ?? null, 'utm' => $utm ?: null]),
            'status' => 'unread',
        ]);

        dispatch(fn () => app(\App\Services\TeleCrm::class)->sync($submission))->afterResponse();

        return ApiResponse::ok(['id' => $submission->id], null, 'Thank you! Our care team will contact you shortly.', 201);
    }

    public function appointment(Request $request): JsonResponse
    {
        $request->merge([
            'appointmentDate' => $request->input('appointmentDate', $request->input('preferredDate')),
            'appointmentTime' => $request->input('appointmentTime', $request->input('preferredTime')),
        ]);

        $data = $this->validate($request, [
            'appointment' => 'required|string|max:200',
            'name' => 'required|string|max:120',
            'phone' => 'required|string|max:40',
            'email' => 'nullable|email:rfc|max:254', // optional: fewer fields, more bookings
            'address' => 'nullable|string|max:500',
            'appointmentDate' => 'required|date_format:Y-m-d|after_or_equal:'.$this->today(),
            'appointmentTime' => ['required', 'regex:/^([01]\d|2[0-3]):[0-5]\d$/'],
            'package' => 'nullable|array',
            'package.id' => 'nullable|string|max:64',
            'package.slug' => 'nullable|string|max:200',
            'package.title' => 'nullable|string|max:200',
            'addOnTests' => 'nullable|array|max:100',
            'addOnTests.*.id' => 'nullable',
            'addOnTests.*.name' => 'required|string|max:200',
            ...$this->locationRules(),
        ], [
            'appointment.required' => 'Appointment service is required',
            'name.required' => 'Full name is required',
            'phone.required' => 'Phone number is required',
            'email.required' => 'A valid email address is required',
            'email.email' => 'A valid email address is required',
            'appointmentDate.required' => 'Preferred appointment date is required',
            'appointmentDate.date_format' => 'A valid appointment date is required',
            'appointmentDate.after_or_equal' => 'Appointment date cannot be in the past',
            'appointmentTime.required' => 'Preferred appointment time is required',
            'appointmentTime.regex' => 'A valid appointment time is required',
            'addOnTests.array' => 'Add-on tests must be an array',
            'addOnTests.*.name.required' => 'One or more add-on tests have invalid details',
            ...$this->locationMessages(),
        ]);

        if ($this->isBot($request)) {
            return $this->fakeAccepted('Your appointment request has been submitted and is pending confirmation');
        }

        // Package: trust the database, not the browser.
        $pkgInput = $data['package'] ?? [];
        $pkgSlug = $pkgInput['slug'] ?? $request->input('packageSlug');
        $pkgId = $pkgInput['id'] ?? $request->input('packageId');
        $package = ($pkgSlug || $pkgId)
            ? Package::where(fn ($q) => $q->when($pkgSlug, fn ($w) => $w->orWhere('slug', $pkgSlug))->when($pkgId, fn ($w) => $w->orWhere('id', $pkgId)))->first()
            : null;
        $packageData = [
            'id' => $package?->id,
            'slug' => $package?->slug ?? $pkgSlug,
            'title' => $package?->title ?? ($pkgInput['title'] ?? $request->input('packageTitle')),
            'amount' => $package?->priceAmount() ?? 0.0,
            'currency' => $package->pricing['currency'] ?? 'AED',
        ];

        // Add-on tests: look each one up by id, falling back to exact name.
        $addOns = [];
        foreach ($data['addOnTests'] ?? [] as $item) {
            $test = LabTest::active()
                ->when(filled($item['id'] ?? null), fn ($q) => $q->whereKey($item['id']), fn ($q) => $q->where('name', $item['name']))
                ->first();
            if (! $test) {
                return ApiResponse::fail('One or more add-on tests are unavailable: '.$item['name']);
            }
            $addOns[] = $this->testLine($test);
        }

        $addOnTotal = array_sum(array_column($addOns, 'finalPrice'));

        $appointment = Appointment::create([
            'appointment' => trim($data['appointment']),
            'customer_name' => trim($data['name']),
            'customer_phone' => trim($data['phone']),
            'customer_email' => filled($data['email'] ?? null) ? strtolower(trim($data['email'])) : null,
            'address' => filled($data['address'] ?? null) ? trim($data['address']) : null,
            'appointment_date' => $data['appointmentDate'],
            'appointment_time' => $data['appointmentTime'],
            'timezone' => self::TZ,
            'package' => $packageData,
            'add_on_tests' => $addOns,
            'pricing' => [
                'packageAmount' => $packageData['amount'],
                'addOnTotal' => $addOnTotal,
                'totalAmount' => $packageData['amount'] + $addOnTotal,
                'currency' => $packageData['currency'],
            ],
            'location' => $this->location($data),
            'status' => 'unread',
        ]);

        BookingNotifier::dispatchFor($appointment);

        return ApiResponse::ok([
            'id' => $appointment->id,
            'status' => $appointment->status,
            'appointmentDate' => $data['appointmentDate'],
            'appointmentTime' => $data['appointmentTime'],
            'timezone' => self::TZ,
            'pricing' => $appointment->pricing,
        ], null, 'Your appointment request has been submitted and is pending confirmation', 201);
    }

    public function testBooking(Request $request): JsonResponse
    {
        $request->merge([
            'appointmentDate' => $request->input('appointmentDate', $request->input('bookingDate', $request->input('preferredDate'))),
            'appointmentTime' => $request->input('appointmentTime', $request->input('bookingTime', $request->input('preferredTime'))),
        ]);

        $data = $this->validate($request, [
            'name' => 'required|string|max:120',
            'phone' => 'required|string|max:40',
            'email' => 'nullable|email:rfc|max:254',
            'appointmentDate' => 'nullable|date_format:Y-m-d|after_or_equal:'.$this->today(),
            'appointmentTime' => ['nullable', 'regex:/^([01]\d|2[0-3]):[0-5]\d$/'],
            'tests' => 'required|array|min:1|max:100',
            'tests.*.id' => 'required',
            'address' => 'nullable|string|max:500',
            ...$this->locationRules(),
        ], [
            'name.required' => 'Full name is required',
            'phone.required' => 'Phone number is required',
            'email.email' => 'Please enter a valid email address',
            'appointmentDate.date_format' => 'A valid appointment date is required',
            'appointmentDate.after_or_equal' => 'Appointment date cannot be in the past',
            'appointmentTime.regex' => 'A valid appointment time is required',
            'tests.required' => 'Please select at least one test',
            'tests.min' => 'Please select at least one test',
            'tests.*.id.required' => 'Invalid test selection',
            ...$this->locationMessages(),
        ]);

        if ($this->isBot($request)) {
            return $this->fakeAccepted('Your test booking request has been submitted successfully');
        }

        $ids = collect($data['tests'])->pluck('id')->map(fn ($id) => (string) $id)->unique()->values();
        $tests = LabTest::active()->whereIn('id', $ids)->get()->keyBy(fn ($t) => (string) $t->id);
        $missing = $ids->reject(fn ($id) => $tests->has($id));
        if ($missing->isNotEmpty()) {
            return ApiResponse::fail('One or more selected tests are unavailable: '.$missing->implode(', '));
        }

        $lines = $ids->map(fn ($id) => $this->testLine($tests[$id]))->all();
        $subtotal = array_sum(array_column($lines, 'price'));
        $total = array_sum(array_column($lines, 'finalPrice'));

        $booking = TestBooking::create([
            'customer_name' => trim($data['name']),
            'customer_phone' => trim($data['phone']),
            'customer_email' => isset($data['email']) ? strtolower(trim($data['email'])) : null,
            'appointment_date' => $data['appointmentDate'] ?? null,
            'appointment_time' => $data['appointmentTime'] ?? null,
            'address' => filled($data['address'] ?? null) ? trim($data['address']) : null,
            'tests' => $lines,
            'pricing' => ['subtotal' => $subtotal, 'savings' => $subtotal - $total, 'total' => $total, 'currency' => 'AED'],
            'location' => $this->location($data),
            'status' => 'unread',
        ]);

        BookingNotifier::dispatchFor($booking);

        return ApiResponse::ok([
            'id' => $booking->id,
            'status' => $booking->status,
            'appointmentDate' => $data['appointmentDate'] ?? null,
            'appointmentTime' => $data['appointmentTime'] ?? null,
        ], null, 'Your test booking request has been submitted successfully', 201);
    }

    // ---------------------------------------------------------------------

    private function validate(Request $request, array $rules, array $messages): array
    {
        $v = Validator::make($request->all(), $rules, $messages);
        if ($v->fails()) {
            throw new ValidationException($v);
        }

        return $v->validated();
    }

    private function today(): string
    {
        return Carbon::now(self::TZ)->toDateString();
    }

    private function testLine(LabTest $t): array
    {
        return [
            'id' => $t->id,
            'name' => $t->name,
            'shortDescription' => $t->short_description,
            'price' => (float) $t->price,
            'discountPrice' => $t->finalPrice(),
            'finalPrice' => $t->finalPrice(),
        ];
    }

    private function locationRules(): array
    {
        return [
            'location' => 'nullable|array',
            'location.latitude' => 'required_with:location|numeric|between:-90,90',
            'location.longitude' => 'required_with:location|numeric|between:-180,180',
            'location.accuracy' => 'nullable|numeric|min:0',
            'location.source' => 'nullable|string|max:60',
            'location.capturedAt' => 'nullable|date',
        ];
    }

    private function locationMessages(): array
    {
        return [
            'location.latitude.*' => 'Valid location coordinates are required',
            'location.longitude.*' => 'Valid location coordinates are required',
            'location.accuracy.*' => 'Invalid location accuracy',
            'location.capturedAt.date' => 'Invalid location capture date',
        ];
    }

    private function location(array $data): ?array
    {
        $l = $data['location'] ?? null;
        if (! $l) {
            return null;
        }

        return [
            'latitude' => (float) $l['latitude'],
            'longitude' => (float) $l['longitude'],
            'accuracy' => isset($l['accuracy']) ? (float) $l['accuracy'] : null,
            'source' => $l['source'] ?? 'browser-geolocation',
            'capturedAt' => isset($l['capturedAt']) ? Carbon::parse($l['capturedAt'])->toIso8601ZuluString() : null,
        ];
    }

    /** Optional honeypot: a hidden "website" field that real visitors leave empty. */
    private function isBot(Request $request): bool
    {
        return filled($request->input('website'));
    }

    private function fakeAccepted(string $message): JsonResponse
    {
        return ApiResponse::ok(['id' => (string) str()->uuid(), 'status' => 'unread'], null, $message, 201);
    }
}
