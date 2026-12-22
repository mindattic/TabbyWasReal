# Writes dist/site/: exactly the files the page needs, for MindAttic.Deploy to upload to
# https://mindattic.com/tabbywasreal/ (its projects.json entry runs this first; TWR-T37).
# Only files git tracks are copied, so nothing local or generated can go online by accident.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$out = Join-Path $root 'dist\site'

$files = & git -C $root -c core.quotepath=off ls-files -- index.html css js lib assets
if ($LASTEXITCODE -ne 0 -or -not $files) { Write-Error 'git ls-files listed nothing'; exit 1 }
# source material the page never loads: the original story page and its signed third-party artwork
$skip = @('assets/TabbyWasReal.html', 'assets/images/image4.png')
$files = @($files | Where-Object { $skip -notcontains $_ })

if (Test-Path -LiteralPath $out) { Remove-Item -LiteralPath $out -Recurse -Force }
foreach ($f in $files) {
    $to = Join-Path $out $f
    New-Item -ItemType Directory -Force -Path (Split-Path $to -Parent) | Out-Null
    Copy-Item -LiteralPath (Join-Path $root $f) -Destination $to
}
$mb = [math]::Round((Get-ChildItem -LiteralPath $out -Recurse -File | Measure-Object Length -Sum).Sum / 1MB, 1)
Write-Host "dist/site: $($files.Count) files, $mb MB"
exit 0
