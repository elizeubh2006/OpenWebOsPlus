. "$PSScriptRoot\Common.ps1"
Connect-TV
if (!(Get-TVInstalled)) { throw 'Aplicativo ausente' }
Start-TVMonitor 'monitor'
