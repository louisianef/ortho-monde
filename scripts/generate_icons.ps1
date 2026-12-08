$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$iconsDir = Join-Path $root "icons"
New-Item -ItemType Directory -Force -Path $iconsDir | Out-Null

function New-RoundedRectPath {
    param(
        [float]$x,
        [float]$y,
        [float]$w,
        [float]$h,
        [float]$r
    )
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $r * 2
    $path.AddArc($x, $y, $d, $d, 180, 90)
    $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
    $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
    $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    return $path
}

function New-OrthoMondeIcon {
    param(
        [int]$size,
        [string]$outPath
    )
    $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)

    $s = [float]$size / 512.0

    # Background rounded square with indigo-to-magenta gradient
    $bgRect = New-Object System.Drawing.RectangleF(0, 0, $size, $size)
    $bgPath = New-RoundedRectPath -x 0 -y 0 -w $size -h $size -r (112 * $s)
    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        [System.Drawing.PointF]::new(0, 0),
        [System.Drawing.PointF]::new($size, $size),
        [System.Drawing.Color]::FromArgb(255, 79, 70, 229),
        [System.Drawing.Color]::FromArgb(255, 236, 72, 153)
    )
    $g.FillPath($bgBrush, $bgPath)

    # Subtle top-left highlight orb
    $orbBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(36, 255, 255, 255))
    $g.FillEllipse($orbBrush, (-40 * $s), (-60 * $s), (340 * $s), (340 * $s))

    # White passport/notebook card shadow
    $shadowPath = New-RoundedRectPath -x (112 * $s) -y (124 * $s) -w (288 * $s) -h (296 * $s) -r (42 * $s)
    $shadowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(55, 30, 27, 75))
    $g.FillPath($shadowBrush, $shadowPath)

    # White notebook body
    $bookPath = New-RoundedRectPath -x (106 * $s) -y (112 * $s) -w (288 * $s) -h (296 * $s) -r (42 * $s)
    $whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 255, 255, 255))
    $g.FillPath($whiteBrush, $bookPath)

    # Notebook spine stripe (left teal/indigo accent)
    $spinePath = New-RoundedRectPath -x (106 * $s) -y (112 * $s) -w (44 * $s) -h (296 * $s) -r (20 * $s)
    $spineBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 199, 210, 254))
    $g.SetClip($bookPath)
    $g.FillPath($spineBrush, $spinePath)
    $g.ResetClip()

    # Ruled lines inside the notebook
    $linePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 199, 210, 254), (10 * $s))
    $linePen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $linePen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $g.DrawLine($linePen, (176 * $s), (192 * $s), (346 * $s), (192 * $s))
    $g.DrawLine($linePen, (176 * $s), (242 * $s), (346 * $s), (242 * $s))
    $g.DrawLine($linePen, (176 * $s), (292 * $s), (296 * $s), (292 * $s))

    # Coral highlighted word accent bar on middle line
    $accentPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 236, 72, 153), (12 * $s))
    $accentPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $accentPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $g.DrawLine($accentPen, (230 * $s), (242 * $s), (306 * $s), (242 * $s))

    # Golden star seal in bottom-right corner of notebook
    $cx = 362.0 * $s
    $cy = 344.0 * $s
    $outerR = 72.0 * $s
    $innerR = 32.0 * $s
    $starPts = New-Object System.Collections.Generic.List[System.Drawing.PointF]
    for ($i = 0; $i -lt 10; $i++) {
        $angle = (-90.0 + $i * 36.0) * [Math]::PI / 180.0
        $rad = if ($i % 2 -eq 0) { $outerR } else { $innerR }
        $starPts.Add([System.Drawing.PointF]::new($cx + $rad * [Math]::Cos($angle), $cy + $rad * [Math]::Sin($angle)))
    }

    $starShadowPts = New-Object System.Collections.Generic.List[System.Drawing.PointF]
    foreach ($pt in $starPts) {
        $starShadowPts.Add([System.Drawing.PointF]::new($pt.X, $pt.Y + 6 * $s))
    }
    $starShadowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(65, 30, 27, 75))
    $g.FillPolygon($starShadowBrush, $starShadowPts.ToArray())

    $starBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        [System.Drawing.PointF]::new($cx - $outerR, $cy - $outerR),
        [System.Drawing.PointF]::new($cx + $outerR, $cy + $outerR),
        [System.Drawing.Color]::FromArgb(255, 253, 224, 71),
        [System.Drawing.Color]::FromArgb(255, 245, 158, 11)
    )
    $g.FillPolygon($starBrush, $starPts.ToArray())
    $starOutlinePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 255, 255, 255), (6 * $s))
    $starOutlinePen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
    $g.DrawPolygon($starOutlinePen, $starPts.ToArray())

    # Small sparkle top-right
    $sparkBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(235, 254, 240, 138))
    $g.FillEllipse($sparkBrush, (370 * $s), (76 * $s), (28 * $s), (28 * $s))
    $g.FillEllipse($sparkBrush, (406 * $s), (112 * $s), (16 * $s), (16 * $s))

    $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)

    $bgPath.Dispose(); $bgBrush.Dispose(); $orbBrush.Dispose()
    $shadowPath.Dispose(); $shadowBrush.Dispose()
    $bookPath.Dispose(); $whiteBrush.Dispose()
    $spinePath.Dispose(); $spineBrush.Dispose()
    $linePen.Dispose(); $accentPen.Dispose()
    $starShadowBrush.Dispose(); $starBrush.Dispose(); $starOutlinePen.Dispose(); $sparkBrush.Dispose()
    $g.Dispose(); $bmp.Dispose()
}

New-OrthoMondeIcon -size 512 -outPath (Join-Path $iconsDir "icon-512.png")
New-OrthoMondeIcon -size 192 -outPath (Join-Path $iconsDir "icon-192.png")

Get-Item (Join-Path $iconsDir "icon-192.png"), (Join-Path $iconsDir "icon-512.png") | Select-Object Name, Length
