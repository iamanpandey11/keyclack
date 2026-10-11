Add-Type -AssemblyName System.Drawing

$src = "C:\Users\paman\.gemini\antigravity-ide\brain\1d6280f5-beb4-47ba-b759-56478769531b\keyclack_icon_1791710664463.jpg"
$pngOut = "$PSScriptRoot\..\public\keyclack-icon.png"
$icoOut = "$PSScriptRoot\..\public\icon.ico"
$buildDir = "$PSScriptRoot\..\build"
if (!(Test-Path $buildDir)) {
    New-Item -ItemType Directory -Path $buildDir | Out-Null
}
$buildIcoOut = "$buildDir\icon.ico"

Write-Host "Opening image from: $src"
$img = [System.Drawing.Image]::FromFile($src)

# Create 256x256 high quality bitmap
$thumb = New-Object System.Drawing.Bitmap 256, 256
$g = [System.Drawing.Graphics]::FromImage($thumb)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.DrawImage($img, 0, 0, 256, 256)

# Save PNG
$thumb.Save($pngOut, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Saved PNG to: $pngOut"

# Save ICO
$hIcon = $thumb.GetHicon()
$icon = [System.Drawing.Icon]::FromHandle($hIcon)
$fs = New-Object System.IO.FileStream($icoOut, [System.IO.FileMode]::Create)
$icon.Save($fs)
$fs.Close()
Write-Host "Saved ICO to: $icoOut"

# Also copy to build/icon.ico for electron-builder
Copy-Item $icoOut -Destination $buildIcoOut -Force
Write-Host "Saved ICO to: $buildIcoOut"

$g.Dispose()
$thumb.Dispose()
$img.Dispose()
Write-Host "All icons generated successfully!"
