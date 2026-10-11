# Stop all running KeyClack processes
Write-Host "1. Stopping any running KeyClack instances..."
Stop-Process -Name "KeyClack" -Force -ErrorAction SilentlyContinue

# Remove old desktop setup file
Write-Host "2. Removing installer from Desktop..."
$desktopPath = [Environment]::GetFolderPath("Desktop")
Remove-Item "$desktopPath\KeyClack*.exe" -Force -ErrorAction SilentlyContinue

# Clean temporary unpack directories
Write-Host "3. Cleaning temporary files..."
Get-ChildItem "$env:LOCALAPPDATA\Temp" -Filter "*KeyClack*" -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue

# Clean roaming AppData (settings & caches)
Write-Host "4. Cleaning AppData config..."
Remove-Item "$env:APPDATA\keyclack" -Recurse -Force -ErrorAction SilentlyContinue

# Reset Windows Explorer Icon Cache
Write-Host "5. Clearing Windows Explorer Icon Cache..."
taskkill /f /im explorer.exe
Remove-Item "$env:LOCALAPPDATA\IconCache.db" -Force -ErrorAction SilentlyContinue
Remove-Item "$env:LOCALAPPDATA\Microsoft\Windows\Explorer\iconcache_*.db" -Force -ErrorAction SilentlyContinue
Start-Process explorer.exe

Write-Host "Done! Machine is completely cleaned of KeyClack and Windows icon cache is refreshed."
