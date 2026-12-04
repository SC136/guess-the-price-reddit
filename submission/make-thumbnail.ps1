Add-Type -AssemblyName System.Drawing
$w = 1200; $h = 800
$bmp = New-Object System.Drawing.Bitmap $w, $h
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'AntiAliasGridFit'
$bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush (New-Object System.Drawing.Point 0,0), (New-Object System.Drawing.Point 0,$h), ([System.Drawing.Color]::FromArgb(52,35,138)), ([System.Drawing.Color]::FromArgb(19,14,48))
$g.FillRectangle($bg, 0, 0, $w, $h)
$rnd = New-Object System.Random 12
for ($i = 0; $i -lt 90; $i++) { $x = $rnd.Next($w); $y = $rnd.Next($h); $s = $rnd.Next(1,4); $g.FillEllipse((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(180,255,255,255))), $x, $y, $s, $s) }
# Products as white cards with photos
$files = @('seed-07.jpg','seed-10.webp','seed-06.jpg','seed-12.webp','seed-08.jpg')
$cards = @(@(640,90,-6),@(770,300,4),@(640,470,-3),@(860,500,5),@(930,90,3))
for ($i = 0; $i -lt 5; $i++) {
  $src = [System.Drawing.Image]::FromFile((Resolve-Path ("..\public\products\" + $files[$i])))
  $cx = $cards[$i][0]; $cy = $cards[$i][1]
  $card = New-Object System.Drawing.Rectangle $cx, $cy, 240, 200
  $g.FillRectangle((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)), $card)
  $scale = [Math]::Min(210/$src.Width, 170/$src.Height)
  $iw = [int]($src.Width*$scale); $ih = [int]($src.Height*$scale)
  $g.DrawImage($src, $cx + (240-$iw)/2, $cy + 10 + (170-$ih)/2, $iw, $ih)
  $src.Dispose()
}
# Coin
$coin = New-Object System.Drawing.Rectangle 90, 120, 150, 150
$g.FillEllipse((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255,183,3))), $coin)
$f1 = New-Object System.Drawing.Font 'Segoe UI', 84, ([System.Drawing.FontStyle]::Bold)
$sf = New-Object System.Drawing.StringFormat; $sf.Alignment = 'Center'; $sf.LineAlignment = 'Center'
$g.DrawString([string][char]0x20B9, $f1, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(58,37,0))), (New-Object System.Drawing.RectangleF 90,120,150,150), $sf)
# Title
$f2 = New-Object System.Drawing.Font 'Segoe UI', 88, ([System.Drawing.FontStyle]::Bold)
$g.DrawString('Guess the Price', $f2, [System.Drawing.Brushes]::White, 80, 300)
$f3 = New-Object System.Drawing.Font 'Segoe UI', 38
$g.DrawString('A daily Reddit game with real products', $f3, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(220,255,255,255))), 84, 420)
$g.DrawString('Pick the price  ·  or guess it exactly', $f3, (New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255,255,183,3))), 84, 480)
$bmp.Save((Join-Path (Get-Location) 'thumbnail.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
