#requires -Version 5.1
$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path (Split-Path $PSScriptRoot)
$AppId = 'io.github.elizeubh2006.openwebosplus'
$AppVersion = '1.0.0'
$PackagePath = Join-Path $ProjectRoot "dist\${AppId}_${AppVersion}_all.ipk"
$ApprovedHash = '2C7B469D8E054D54D629DD533B99DB03F7E447B2DEC5742614AE071526097803'

function Get-TVVariable([string]$Key) {
    $value = [Environment]::GetEnvironmentVariable("LG_WEBOS_$Key", 'User')
    if ([string]::IsNullOrWhiteSpace($value)) { throw "LG_WEBOS_$Key ausente" }
    return $value
}

function Invoke-Ares([string]$Tool, [string[]]$Options) {
    $command = Join-Path $ProjectRoot "node_modules\.bin\ares-$Tool.cmd"
    if (!(Test-Path -LiteralPath $command)) { throw "CLI local ausente: ares-$Tool" }
    # Never forward raw CLI output. Device details can include secrets.
    for ($attempt = 0; $attempt -lt 2; $attempt++) {
        $ErrorActionPreference = 'Continue'
        $lines = & $command @Options 2>&1
        $code = $LASTEXITCODE
        $ErrorActionPreference = 'Stop'
        $result = ($lines -join "`n")
        if ($code -eq 0) { return $result }
        if ($result -match 'authentication|passphrase|private key') {
            throw "Falha de autenticacao em ares-$Tool. Verifique o Developer Mode."
        }
        if ($result -notmatch 'Connection timed out' -or $attempt -or
            !($Options -match '^-(i|l|F|r)$')) { throw "ares-$Tool falhou (codigo $code)" }
        Start-Sleep -Seconds 3
    }
}

function Get-TVPackage {
    if (!(Test-Path -LiteralPath $PackagePath -PathType Leaf)) { throw 'IPK ausente' }
    $hash = (Get-FileHash -LiteralPath $PackagePath -Algorithm SHA256).Hash
    if ($hash -ne $ApprovedHash) { throw 'SHA256 divergente. Implantacao bloqueada.' }
    $bytes = & node.exe "$PSScriptRoot\package.js" $PackagePath
    if ($LASTEXITCODE -ne 0 -or [long]$bytes -le 0) { throw 'IPK invalido' }
    [pscustomobject]@{Id=$AppId;Version=$AppVersion;SHA256=$hash;InstalledBytes=[long]$bytes}
}

function Connect-TV {
    $address = Get-TVVariable HOST
    $port = Get-TVVariable PORT
    $user = Get-TVVariable USERNAME
    $alias = (Get-TVVariable DEVICE) -replace '[^A-Za-z0-9_.-]', '-'
    if (!($address -as [ipaddress]) -or $port -ne '9922' -or $user -ne 'prisoner') {
        throw 'Destino fora do perfil Developer Mode TV'
    }
    if ((Invoke-Ares config @('-c')) -notmatch 'profile set to tv\s*$') { throw 'Perfil da CLI deve ser tv' }
    try { $devices = (Invoke-Ares setup-device @('-F')) | ConvertFrom-Json }
    catch { throw 'Falha ao consultar cadastro da CLI' }
    $targets = @($devices | Where-Object {
        $_.deviceinfo.ip -eq $address -and $_.deviceinfo.port -eq $port -and $_.deviceinfo.user -eq $user
    })
    if ($targets.Count -gt 1) { $targets = @($targets | Where-Object name -eq $alias) }
    if ($targets.Count -ne 1) { throw 'Cadastro da TV ausente ou ambiguo. Verifique ares-setup-device.' }
    $target = $targets[0].name
    if ($target -notmatch '^[a-zA-Z0-9_][a-zA-Z0-9_.-]*$') { throw 'Alias da CLI invalido' }
    $info = Invoke-Ares device @('-d',$target,'-i')
    if ($info -notmatch '(?m)^modelName\s*:\s*50UN8000PSD\s*$') { throw 'Modelo da TV divergente' }
    $script:TVName = $target
    $script:TVInfo = $info
}

function Get-TVState {
    $running = Invoke-Ares launch @('-d',$TVName,'-r')
    return $running -cmatch ('(?m)^' + [regex]::Escape($AppId) + '(?:\s|$)')
}

function Get-TVFreeKB {
    $disk = Invoke-Ares novacom @('-d',$TVName,'-r','df -k /media/developer')
    if ($disk -notmatch '(?m)^\S+\s+\d+\s+\d+\s+(\d+)\s+\d+%') { throw 'Espaco indisponivel' }
    return [long]$Matches[1]
}

function Get-TVInstalled {
    $list = Invoke-Ares install @('-d',$TVName,'-F')
    $pattern = '(?m)^id : ' + [regex]::Escape($AppId) + '\s*$'
    $items = @($list -split '(?m)(?=^id : )' | Where-Object { $_ -match $pattern })
    if (!$items.Count) {
        if ($list.Contains($AppId)) { throw 'Identidade ambigua no inventario' }
        return $false
    }
    if ($items.Count -ne 1 -or $items[0] -cnotmatch $pattern -or
        $items[0] -cnotmatch '(?m)^title : Open WebOS Plus\s*$' -or
        $items[0] -cnotmatch ('(?m)^version : '+[regex]::Escape($AppVersion)+'\s*$')) {
        throw 'Conflito de identidade ou versao. Aplicativo preservado.'
    }
    return $true
}

function Install-TVPackage {
    $package = Get-TVPackage
    if (Get-TVInstalled) { Write-Output 'Versao instalada confirmada. IPK preservado.'; return }
    $required = $package.InstalledBytes + (Get-Item -LiteralPath $PackagePath).Length
    if ((Get-TVFreeKB)*1024 -lt $required) { throw 'Espaco livre insuficiente' }
    if ((Get-FileHash -LiteralPath $PackagePath).Hash -ne $ApprovedHash) { throw 'IPK alterado' }
    $null = Invoke-Ares install @('-d',$TVName,$PackagePath)
    if (!(Get-TVInstalled)) { throw 'Instalacao nao confirmada' }
    Write-Output 'Instalacao confirmada.'
}

function Set-TVRunning([bool]$Open) {
    if (!(Get-TVInstalled)) { throw 'Aplicativo ausente' }
    if ((Get-TVState) -ne $Open) {
        if ($Open) { $null = Invoke-Ares launch @('-d',$TVName,$AppId) }
        else { $null = Invoke-Ares launch @('-d',$TVName,'-c',$AppId) }
        Start-Sleep -Seconds 4
    }
    if ((Get-TVState) -ne $Open) { throw 'Estado solicitado nao confirmado' }
    [pscustomobject]@{Id=$AppId;Running=$Open}
}

function Start-TVMonitor([string]$Mode) {
    & node.exe "$PSScriptRoot\stability.js" $TVName $Mode
    if ($LASTEXITCODE) { throw 'Ensaio incompleto ou com falhas. Consulte os registros.' }
}
