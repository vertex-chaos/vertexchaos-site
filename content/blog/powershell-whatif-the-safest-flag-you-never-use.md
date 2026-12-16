---
title: "PowerShell -WhatIf: the safest flag you never use"
date: "2026-06-15"
summary: "Every destructive PowerShell script that runs in production should support -WhatIf. Here is why most don't, and how to add it in a few minutes."
tags: ["PowerShell", "Windows", "Active Directory"]
---

Every week someone in an IT forum posts a screenshot of a script that deleted the wrong things. Disabled the wrong accounts. Moved the wrong OUs. The post always ends the same way: "is there a way to undo this?"

Usually there isn't. But there was a way to not do it in the first place.

## What -WhatIf actually does

`-WhatIf` is a common parameter supported by cmdlets that change state, such as `Remove-ADUser`, `Set-ADUser`, `Move-ADObject` and `Disable-ADAccount`. When you pass it, the cmdlet reports what it *would* do and changes nothing.

```powershell
Get-ADUser -Filter { Enabled -eq $false -and LastLogonDate -lt "2024-01-01" } |
  Disable-ADAccount -WhatIf
```

Output:

```
What if: Performing the operation "Set" on target "CN=john.smith,OU=Users,DC=corp,DC=local".
What if: Performing the operation "Set" on target "CN=jane.doe,OU=Contractors,DC=corp,DC=local".
```

You get a full list of every object that would be touched. No changes are made.

## The problem: most scripts don't support it

A plain script that calls `Remove-ADUser $user` inside a loop does not accept `-WhatIf` at all. You have to opt in with `[CmdletBinding(SupportsShouldProcess)]` and gate each change behind `$PSCmdlet.ShouldProcess()`.

```powershell
[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory)]
    [string]$OUPath,
    [int]$DaysInactive = 90
)

$cutoff = (Get-Date).AddDays(-$DaysInactive)
$stale = Get-ADUser -SearchBase $OUPath -Filter { LastLogonDate -lt $cutoff -and Enabled -eq $true }

foreach ($user in $stale) {
    if ($PSCmdlet.ShouldProcess($user.SamAccountName, "Disable account")) {
        Disable-ADAccount -Identity $user
        Write-Verbose "Disabled: $($user.SamAccountName)"
    }
}
```

Now `.\Disable-StaleAccounts.ps1 -OUPath "OU=Users,DC=corp,DC=local" -WhatIf` lists every account it would disable and changes nothing. Each action runs only when you drop `-WhatIf`.

## The pattern we put on every AD script

Every script we write that touches Active Directory starts like this:

```powershell
[CmdletBinding(SupportsShouldProcess, ConfirmImpact = 'High')]
param(...)
```

`ConfirmImpact = 'High'` matches PowerShell's default `$ConfirmPreference` of `High`, so every `ShouldProcess` call asks for confirmation before it runs. To run unattended, the operator has to say so explicitly with `-Confirm:$false`. Combined with `-WhatIf`, that gives two safety rails: preview first, then an explicit decision to execute.

## Why this matters at scale

In a 10,000-user directory, a filter that is wrong by a small margin doesn't disable 2 accounts, it disables hundreds. `LastLogonDate` makes this easy to get wrong: it is derived from `lastLogonTimestamp`, which replicates between domain controllers but by default is only updated every 9 to 14 days, so it can lag by up to two weeks. An empty value doesn't necessarily mean "never used" either; it can mean the account hasn't logged on since the attribute started being tracked.

`-WhatIf` costs 30 seconds. Recovering from a bad bulk change costs days.

## Three scripts that always need -WhatIf

1. **Stale account disable**: any user inactive for more than N days.
2. **Group membership cleanup**: removing accounts from security groups in bulk.
3. **OU moves**: restructuring after a reorganization or acquisition.

These cause the most irreversible damage when they go wrong. If your versions don't support `-WhatIf`, add it before they run again.
