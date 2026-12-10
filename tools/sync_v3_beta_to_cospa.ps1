# Sync v3_beta.json from beta-v3 (canonical) to beta-v3-cospa (C1 mirror).
# Run after: python tools/build_v3_beta.py
#
# Paths are relative to repo root:
#   beta-v3/data/v3_beta.json        (source)
#   beta-v3-cospa/data/v3_beta.json  (destination)
#
# If the destination directory is missing, it is created (New-Item -Force).
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path $root "beta-v3/data/v3_beta.json"
$dst = Join-Path $root "beta-v3-cospa/data/v3_beta.json"

Write-Host "Source:      $src"
Write-Host "Destination: $dst"

if (-not (Test-Path -LiteralPath $src)) {
    Write-Error "Canonical file not found: $src"
}

$dstDir = Split-Path -Parent $dst
if (-not (Test-Path -LiteralPath $dstDir)) {
    New-Item -ItemType Directory -Path $dstDir -Force | Out-Null
    Write-Host "Created destination directory: $dstDir"
}

$srcHash = (Get-FileHash -LiteralPath $src -Algorithm SHA256).Hash
Copy-Item -LiteralPath $src -Destination $dst -Force
$dstHash = (Get-FileHash -LiteralPath $dst -Algorithm SHA256).Hash

if ($srcHash -ne $dstHash) {
    Write-Error "SHA256 mismatch after copy. Source=$srcHash Destination=$dstHash"
}

Write-Host "Synced OK (SHA256: $srcHash)"