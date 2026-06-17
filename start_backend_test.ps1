$root = 'c:\Users\Administrator\Videos\FontendFor_SWP391'

# Load .env into current process environment
Get-Content "$root\.env" | Where-Object { $_ -notmatch '^\s*#' -and $_ -match '=' } | ForEach-Object {
    $parts = $_ -split '=', 2
    $key = $parts[0].Trim()
    $val = if ($parts.Length -gt 1) { $parts[1].Trim() } else { '' }
    if ($key) { Set-Item -Path "Env:$key" -Value $val }
}

$env:JAVA_HOME = 'C:\Program Files\Java\jdk-24'
$env:PATH = $env:JAVA_HOME + '\bin;' + $env:PATH

Write-Host "DB_HOST=$env:DB_HOST"
Write-Host "DB_USER=$env:DB_USER"
Write-Host "AES_SECRET set: $($null -ne $env:AES_SECRET -and $env:AES_SECRET -ne '')"

Set-Location "$root\05-Development\backend"
Write-Host "Starting Maven Spring Boot..."
& ".\apache-maven-3.9.6\bin\mvn.cmd" spring-boot:run 2>&1
