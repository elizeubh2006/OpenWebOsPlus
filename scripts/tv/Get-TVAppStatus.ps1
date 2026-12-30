. "$PSScriptRoot\Common.ps1"
Connect-TV
[pscustomobject]@{Id=$AppId;Installed=(Get-TVInstalled);Running=(Get-TVState)}
