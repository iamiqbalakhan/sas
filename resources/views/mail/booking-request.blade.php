@php
    $navy = '#0F3D3E'; $gold = '#C6963F'; $muted = '#5b6b6b'; $line = '#e6ece8';
    $money = fn ($v) => $currency.' '.number_format((float) $v, 2);
@endphp
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SAS Homecare</title></head>
<body style="margin:0;background:#FBF9F5;font-family:Arial,Helvetica,sans-serif;color:#1d2a2a;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF9F5;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:12px;overflow:hidden;border:1px solid {{ $line }};">
    <tr><td style="background:{{ $navy }};padding:24px 28px;color:#fff;">
        <div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;color:{{ $gold }};">SAS Homecare</div>
        <div style="font-size:22px;font-weight:bold;margin-top:6px;">
            {{ $audience === 'admin' ? 'New service request' : 'Thank you, '.\Illuminate\Support\Str::before($name, ' ') }}
        </div>
        <div style="font-size:14px;margin-top:8px;opacity:.9;">{{ $when }}</div>
    </td></tr>
    <tr><td style="padding:24px 28px;font-size:14px;line-height:1.6;">
        @if ($audience === 'customer')
            <p style="margin:0 0 16px;">We have received your request and our team will contact you shortly to confirm the arrangements.</p>
        @endif

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid {{ $line }};border-radius:8px;">
            @foreach (array_filter([
                'Reference' => $reference,
                'Service' => $service,
                'Name' => $name,
                'Phone' => $audience === 'admin' ? $phone : null,
                'Email' => $audience === 'admin' ? $email : null,
                'Address' => $audience === 'admin' ? $address : null,
                'Preferred time' => $when,
            ]) as $label => $value)
                <tr>
                    <td style="padding:10px 12px;border-bottom:1px solid {{ $line }};color:{{ $muted }};width:38%;">{{ $label }}</td>
                    <td style="padding:10px 12px;border-bottom:1px solid {{ $line }};font-weight:bold;">{{ $value }}</td>
                </tr>
            @endforeach
        </table>

        @if (count($items) || $packageAmount)
            <h3 style="font-size:15px;color:{{ $navy }};margin:24px 0 8px;border-left:3px solid {{ $gold }};padding-left:8px;">Summary</h3>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid {{ $line }};border-radius:8px;">
                @if ($packageAmount)
                    <tr><td style="padding:10px 12px;border-bottom:1px solid {{ $line }};">{{ $service }}</td>
                        <td align="right" style="padding:10px 12px;border-bottom:1px solid {{ $line }};">{{ $money($packageAmount) }}</td></tr>
                @endif
                @foreach ($items as $item)
                    <tr><td style="padding:10px 12px;border-bottom:1px solid {{ $line }};">{{ $item['name'] ?? '' }}</td>
                        <td align="right" style="padding:10px 12px;border-bottom:1px solid {{ $line }};">{{ $money($item['finalPrice'] ?? 0) }}</td></tr>
                @endforeach
                <tr><td style="padding:12px;font-weight:bold;">Estimated total</td>
                    <td align="right" style="padding:12px;font-weight:bold;color:{{ $navy }};">{{ $money($total) }}</td></tr>
            </table>
        @endif

        @if ($audience === 'admin' && ! empty($location['latitude']))
            <p style="margin:20px 0 0;"><a href="https://maps.google.com/?q={{ $location['latitude'] }},{{ $location['longitude'] }}" style="color:{{ $navy }};">Open customer location in Google Maps</a></p>
        @endif

        <p style="margin:24px 0 0;">
            @if ($audience === 'admin')
                <a href="{{ $adminUrl }}" style="display:inline-block;background:{{ $navy }};color:#fff;text-decoration:none;padding:10px 18px;border-radius:6px;">Open admin panel</a>
            @elseif ($whatsappUrl)
                Questions? <a href="{{ $whatsappUrl }}" style="color:{{ $navy }};">Message us on WhatsApp</a>.
            @endif
        </p>
    </td></tr>
    <tr><td style="padding:16px 28px;background:#f4f7f5;font-size:12px;color:{{ $muted }};">
        Sila Al Shifa Home Healthcare · M16, Karama Gold Building, Karama, Dubai
    </td></tr>
</table>
</td></tr>
</table>
</body>
</html>
