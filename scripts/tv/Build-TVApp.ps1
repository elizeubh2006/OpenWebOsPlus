. "$PSScriptRoot\Common.ps1"
Push-Location $ProjectRoot
try {
    & npm.cmd run pack
    if ($LASTEXITCODE) { throw 'Falha na compilacao ou empacotamento' }
    Get-FileHash -LiteralPath $PackagePath -Algorithm SHA256
} finally { Pop-Location }
