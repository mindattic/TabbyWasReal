#Requires -Version 5.1
<#
.SYNOPSIS
    What /release does in this repo: puts the game online through MindAttic.Deploy (TWR-T44).

.DESCRIPTION
    There is no local app to install, so Redeploy is the upload. This builds dist/site (tools/build-site.ps1), then
    MindAttic.Deploy's `tabbywasreal` site entry sends the files that changed to mindattic.com/tabbywasreal.
    The build copies the working files, so uncommitted changes to them stop the release.

.EXAMPLE
    .\run.ps1 -Redeploy             build and upload (what /release runs)
    .\run.ps1 -Redeploy -DryRun     build, then list what would be uploaded; upload nothing (/release dry run)
    .\run.ps1 -RunDebug             open the working copy in the browser
    .\run.ps1 -RunRelease           open the live page
#>
param([switch]$Redeploy, [switch]$RunDebug, [switch]$RunRelease, [switch]$DryRun)
$ErrorActionPreference = 'Stop'

# release-app.ps1 reads this block to see that the repo has something to release; the script itself does the work.
$Override = @{ Plan = @{ Kind = 'script'; Command = 'powershell -NoProfile -ExecutionPolicy Bypass -File run.ps1 -Redeploy' } }

if (-not ($Redeploy -or $RunDebug -or $RunRelease)) { Get-Help $PSCommandPath -Detailed; return }
if ($Redeploy) {
    $deploy = Join-Path (Split-Path -Parent $PSScriptRoot) 'MindAttic.Deploy'
    if (-not (Test-Path -LiteralPath (Join-Path $deploy 'src\deploy.js'))) { throw "MindAttic.Deploy not found at $deploy" }
    $dirty = @(git -C $PSScriptRoot status --porcelain -- index.html css js lib assets)
    if ($dirty) {
        $msg = "Uncommitted changes in the files the site is built from:`n  $($dirty -join "`n  ")"
        if ($DryRun) { Write-Warning $msg } else { throw "$msg`nCommit them first." }
    }
    # Deploy looks for dist/site before it runs its build hook, and a dry run skips the hook, so build here first.
    & (Join-Path $PSScriptRoot 'tools\build-site.ps1')
    if ($LASTEXITCODE) { exit $LASTEXITCODE }
    $nodeArgs = @('--use-system-ca', 'src/deploy.js', '--site', 'tabbywasreal')
    if ($DryRun) { $nodeArgs += '--dry-run' }
    Push-Location $deploy
    try { & node @nodeArgs; $code = $LASTEXITCODE } finally { Pop-Location }
    if ($code) { exit $code }
}
if ($RunDebug -and -not $DryRun) { Start-Process (Join-Path $PSScriptRoot 'index.html') }
if ($RunRelease -and -not $DryRun) { Start-Process 'https://mindattic.com/tabbywasreal/' }
