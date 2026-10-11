param(
    [string]$SourceImage = ""
)

Add-Type -AssemblyName System.Drawing

$projectRoot = (Get-Item "$PSScriptRoot\..").FullName
$publicDir = "$projectRoot\public"
$buildDir = "$projectRoot\build"

if (!(Test-Path $buildDir)) {
    New-Item -ItemType Directory -Path $buildDir | Out-Null
}

$pngOut = "$publicDir\keyclack-icon.png"
$publicIcoOut = "$publicDir\icon.ico"
$buildIco = "$buildDir\icon.ico"
$installerIco = "$buildDir\installerIcon.ico"
$uninstallerIco = "$buildDir\uninstallerIcon.ico"

# Resolve source image
if ([string]::IsNullOrWhiteSpace($SourceImage)) {
    $brainIcon = "C:\Users\paman\.gemini\antigravity-ide\brain\803f0c83-26c5-4ac4-9fcf-21d6cdb3c880\keyclack_k_icon_1791717582056.jpg"
    if (Test-Path $brainIcon) {
        $SourceImage = $brainIcon
    } elseif (Test-Path $pngOut) {
        $SourceImage = $pngOut
    } else {
        Write-Error "No source image found!"
        exit 1
    }
}

Write-Host "Processing icon from: $SourceImage"

# Create high-res 512x512 PNG
$img = [System.Drawing.Image]::FromFile($SourceImage)
$thumb = New-Object System.Drawing.Bitmap 512, 512
$g = [System.Drawing.Graphics]::FromImage($thumb)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.DrawImage($img, 0, 0, 512, 512)

$thumb.Save($pngOut, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Saved high-res PNG to: $pngOut"

$g.Dispose()
$thumb.Dispose()
$img.Dispose()

# Generate true 7-tier multi-resolution Windows ICO (16, 24, 32, 48, 64, 128, 256)
function New-WindowsMultiResIco([string]$sourcePng, [string]$destinationIco) {
    $sizes = @(16, 24, 32, 48, 64, 128, 256)
    $src = [System.Drawing.Bitmap]::FromFile($sourcePng)
    $images = @()

    foreach ($size in $sizes) {
        $resized = New-Object System.Drawing.Bitmap $size, $size
        $gr = [System.Drawing.Graphics]::FromImage($resized)
        $gr.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $gr.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $gr.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $gr.DrawImage($src, 0, 0, $size, $size)
        $gr.Dispose()

        $ms = New-Object System.IO.MemoryStream
        if ($size -ge 256) {
            $resized.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
        } else {
            $bw = New-Object System.IO.BinaryWriter($ms)
            $bw.Write([uint32]40)
            $bw.Write([int32]$size)
            $bw.Write([int32]($size * 2))
            $bw.Write([uint16]1)
            $bw.Write([uint16]32)
            $bw.Write([uint32]0)
            $bw.Write([uint32]($size * $size * 4))
            $bw.Write([int32]0)
            $bw.Write([int32]0)
            $bw.Write([uint32]0)
            $bw.Write([uint32]0)

            for ($y = $size - 1; $y -ge 0; $y--) {
                for ($x = 0; $x -lt $size; $x++) {
                    $c = $resized.GetPixel($x, $y)
                    $bw.Write([byte]$c.B)
                    $bw.Write([byte]$c.G)
                    $bw.Write([byte]$c.R)
                    $bw.Write([byte]$c.A)
                }
            }

            $rowBytes = [Math]::Ceiling($size / 32.0) * 4
            $andRow = New-Object byte[] $rowBytes
            for ($y = 0; $y -lt $size; $y++) {
                $bw.Write($andRow)
            }
        }
        $resized.Dispose()
        $images += ,@($size, $ms.ToArray())
        $ms.Dispose()
    }
    $src.Dispose()

    $fs = New-Object System.IO.FileStream($destinationIco, [System.IO.FileMode]::Create)
    $w = New-Object System.IO.BinaryWriter($fs)

    $w.Write([uint16]0)
    $w.Write([uint16]1)
    $w.Write([uint16]$images.Count)

    $offset = 6 + ($images.Count * 16)
    foreach ($entry in $images) {
        $size = $entry[0]
        $data = $entry[1]
        $dimByte = if ($size -ge 256) { [byte]0 } else { [byte]$size }

        $w.Write($dimByte)
        $w.Write($dimByte)
        $w.Write([byte]0)
        $w.Write([byte]0)
        $w.Write([uint16]1)
        $w.Write([uint16]32)
        $w.Write([uint32]$data.Length)
        $w.Write([uint32]$offset)

        $offset += $data.Length
    }

    foreach ($entry in $images) {
        $w.Write($entry[1])
    }

    $w.Close()
    $fs.Close()
}

New-WindowsMultiResIco $pngOut $buildIco
Write-Host "Generated 7-layer multi-resolution ICO (16px to 256px)"

# Synchronize to NSIS installer, uninstaller and public folders
Copy-Item $buildIco -Destination $installerIco -Force
Copy-Item $buildIco -Destination $uninstallerIco -Force
Copy-Item $buildIco -Destination $publicIcoOut -Force

Write-Host "Synchronized icons across build and public:"
Write-Host "  - $buildIco"
Write-Host "  - $installerIco"
Write-Host "  - $uninstallerIco"
Write-Host "  - $publicIcoOut"
Write-Host "All icons generated and synced successfully!"
