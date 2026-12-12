@php $navy = '#0F3D3E'; $gold = '#C6963F'; $muted = '#5b6b6b'; $line = '#e6ece8'; @endphp
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SAS Homecare</title></head>
<body style="margin:0;background:#FBF9F5;font-family:Arial,Helvetica,sans-serif;color:#1d2a2a;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF9F5;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:12px;overflow:hidden;border:1px solid {{ $line }};">
    <tr><td style="background:{{ $navy }};padding:24px 28px;color:#fff;">
        <div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;color:{{ $gold }};">SAS Homecare</div>
        <div style="font-size:22px;font-weight:bold;margin-top:6px;">New website lead</div>
    </td></tr>
    <tr><td style="padding:24px 28px;font-size:14px;line-height:1.6;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid {{ $line }};border-radius:8px;">
            @foreach ($rows as $label => $value)
                <tr>
                    <td style="padding:10px 12px;border-bottom:1px solid {{ $line }};color:{{ $muted }};width:32%;vertical-align:top;">{{ $label }}</td>
                    <td style="padding:10px 12px;border-bottom:1px solid {{ $line }};font-weight:bold;white-space:pre-line;">{{ $value }}</td>
                </tr>
            @endforeach
        </table>
        <p style="margin:20px 0 0;">
            @if ($phone)<a href="tel:{{ $phone }}" style="color:{{ $navy }};">Call</a> &middot;
            <a href="https://wa.me/{{ ltrim($phone, '+') }}" style="color:{{ $navy }};">WhatsApp</a> &middot; @endif
            <a href="{{ $adminUrl }}" style="color:{{ $navy }};">Open in admin</a>
        </p>
    </td></tr>
</table>
</td></tr>
</table>
</body>
</html>
