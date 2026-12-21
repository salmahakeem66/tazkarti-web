<#
.SYNOPSIS
    One-time local setup for the Tazkarti web app.

.DESCRIPTION
    Checks Node.js and npm, then installs the exact package versions from package-lock.json.
    On Windows, run setup.cmd if PowerShell blocks scripts.
#>
$ErrorActionPreference = 'Stop'
Set-Location -Path $PSScriptRoot

function Write-Step([string]$Message) { Write-Host "`n==> $Message" -ForegroundColor Cyan }

Write-Step 'Checking Node.js'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw 'Node.js not found. Install the LTS version from https://nodejs.org and run this script again.'
}
$nodeVersion = [version]((& node --version).TrimStart('v'))
if ($nodeVersion -lt [version]'20.19.0') {
    throw "Node.js $nodeVersion is too old for Vite. Install Node.js 20.19+ or 22.12+."
}
Write-Host "    Node.js $nodeVersion found." -ForegroundColor Green

# npm.cmd avoids the PowerShell script-execution policy that can block npm.ps1.
$npm = if ($IsWindows -or $env:OS -eq 'Windows_NT') { 'npm.cmd' } else { 'npm' }

Write-Step 'Installing packages'
$command = if (Test-Path (Join-Path $PSScriptRoot 'package-lock.json')) { 'ci' } else { 'install' }
& $npm $command
if ($LASTEXITCODE -ne 0) { throw "npm $command failed with exit code $LASTEXITCODE." }

Write-Host "`nSetup complete. Start the API first (see Tazkarti.Api/README.md), then run:" -ForegroundColor Green
Write-Host "    $npm run dev"
Write-Host '    and open http://localhost:5173'
