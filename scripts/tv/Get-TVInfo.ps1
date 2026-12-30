. "$PSScriptRoot\Common.ps1"
Connect-TV
$TVInfo -split "`n" | Where-Object { $_ -match '^(modelName|sdkVersion|firmwareVersion|boardType)\s*:' }
"AvailableKB : $(Get-TVFreeKB)"
$system = Invoke-Ares novacom @('-d',$TVName,'-r','uname -m; head -3 /proc/meminfo')
$system -split "`n" | Where-Object { $_ -match '^(arm|aarch|MemTotal:|MemFree:|MemAvailable:)' }
$apps = Invoke-Ares install @('-d',$TVName,'-l')
$running = Invoke-Ares launch @('-d',$TVName,'-r')
[pscustomobject]@{
    DevelopmentApps = @($apps -split "`n" | Where-Object { $_ -match '^[a-zA-Z0-9_.-]+$' })
    RunningApps = @($running -split "`n" | Where-Object { $_ -match '^[a-zA-Z0-9_.-]+$' })
}
