param([switch]$Stability)
. "$PSScriptRoot\Common.ps1"
$null = Get-TVPackage
Connect-TV
Install-TVPackage
Set-TVRunning $true
if ($Stability) { Start-TVMonitor 'cycle' }
