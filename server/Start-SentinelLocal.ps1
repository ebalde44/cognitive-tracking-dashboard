<#
.SYNOPSIS
  SENTINEL-NEURO Zero-Dependency Windows Local Server + Persistent Telemetry Store
.DESCRIPTION
  Runs the full-stack dashboard + REST API natively on Windows PowerShell without
  requiring Python or Node.js. Persists packets and interventions to database/local_store.json.
#>
param(
    [int]$Port = 8080
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $PSScriptRoot
$DocsDir = Join-Path $RootDir "docs"
$DbDir = Join-Path $RootDir "database"
$StorePath = Join-Path $DbDir "local_store.json"

New-Item -ItemType Directory -Force -Path $DbDir | Out-Null

function Get-Store {
    if (Test-Path $StorePath) {
        try {
            $loaded = Get-Content -Raw -Path $StorePath | ConvertFrom-Json
            if ($null -eq $loaded.simulations) {
                $loaded | Add-Member -NotePropertyName "simulations" -NotePropertyValue @() -Force
            }
            return $loaded
        } catch {}
    }
    return [PSCustomObject]@{
        packets = @()
        interventions = @()
        simulations = @()
        nextPacketId = 1
        nextInterventionId = 1
    }
}

function Save-Store($Store) {
    $Store | ConvertTo-Json -Depth 8 | Set-Content -Path $StorePath -Encoding UTF8
}

$Store = Get-Store
Save-Store $Store

$Listener = New-Object System.Net.HttpListener
$Prefix = "http://127.0.0.1:$Port/"
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

Write-Host "[SENTINEL-NEURO] Native Windows API Server listening on $Prefix"
Write-Host "[SENTINEL-NEURO] Persistent local telemetry store: $StorePath"
Write-Host "[SENTINEL-NEURO] Press Ctrl+C to stop."

$MimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".svg"  = "image/svg+xml"
    ".png"  = "image/png"
    ".md"   = "text/markdown; charset=utf-8"
}

function Send-Json($Response, $Obj, [int]$StatusCode = 200) {
    $Json = $Obj | ConvertTo-Json -Depth 8 -Compress
    $Bytes = [System.Text.Encoding]::UTF8.GetBytes($Json)
    $Response.StatusCode = $StatusCode
    $Response.ContentType = "application/json; charset=utf-8"
    $Response.Headers.Add("Access-Control-Allow-Origin", "*")
    $Response.Headers.Add("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
    $Response.Headers.Add("Access-Control-Allow-Headers", "Content-Type")
    $Response.ContentLength64 = $Bytes.Length
    $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    $Response.Close()
}

try {
    while ($Listener.IsListening) {
        $Context = $Listener.GetContext()
        $Request = $Context.Request
        $Response = $Context.Response
        $Path = $Request.Url.AbsolutePath

        if ($Request.HttpMethod -eq "OPTIONS") {
            $Response.StatusCode = 204
            $Response.Headers.Add("Access-Control-Allow-Origin", "*")
            $Response.Headers.Add("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
            $Response.Headers.Add("Access-Control-Allow-Headers", "Content-Type")
            $Response.Close()
            continue
        }

        if ($Path -eq "/api/health" -and $Request.HttpMethod -eq "GET") {
            Send-Json $Response ([PSCustomObject]@{
                status = "ok"
                engine = "Windows Local REST API (Persistent Store)"
                dbPath = "local_store.json"
                packetCount = @($Store.packets).Count
                interventionCount = @($Store.interventions).Count
                timestamp = (Get-Date).ToUniversalTime().ToString("o")
            })
            continue
        }

        if ($Path -eq "/api/packets" -and $Request.HttpMethod -eq "GET") {
            $Recent = @($Store.packets | Select-Object -Last 60)
            [array]::Reverse($Recent)
            Send-Json $Response ([PSCustomObject]@{ packets = $Recent })
            continue
        }

        if ($Path -eq "/api/interventions" -and $Request.HttpMethod -eq "GET") {
            $Recent = @($Store.interventions | Select-Object -Last 50)
            [array]::Reverse($Recent)
            Send-Json $Response ([PSCustomObject]@{ interventions = $Recent })
            continue
        }

        if ($Path -eq "/api/simulations" -and $Request.HttpMethod -eq "GET") {
            $Sims = @($Store.simulations)
            Send-Json $Response ([PSCustomObject]@{ simulations = $Sims })
            continue
        }

        if ($Path -eq "/api/simulations" -and $Request.HttpMethod -eq "POST") {
            $Reader = New-Object System.IO.StreamReader($Request.InputStream, $Request.ContentEncoding)
            $Body = $Reader.ReadToEnd()
            $Item = $Body | ConvertFrom-Json
            $Item | Add-Member -NotePropertyName "updated_at" -NotePropertyValue ((Get-Date).ToUniversalTime().ToString("o")) -Force
            $Filtered = @($Store.simulations | Where-Object { $_.id -ne $Item.id })
            $Store.simulations = @($Item) + $Filtered
            Save-Store $Store
            Send-Json $Response ([PSCustomObject]@{ simulation = $Item }) 201
            continue
        }

        if ($Path -eq "/api/simulations" -and $Request.HttpMethod -eq "DELETE") {
            $SimId = $Request.QueryString["id"]
            if ($SimId) {
                $Store.simulations = @($Store.simulations | Where-Object { $_.id -ne $SimId })
                Save-Store $Store
            }
            Send-Json $Response ([PSCustomObject]@{ deleted = $SimId })
            continue
        }

        if ($Path -eq "/api/telemetry" -and $Request.HttpMethod -eq "POST") {
            $Reader = New-Object System.IO.StreamReader($Request.InputStream, $Request.ContentEncoding)
            $Body = $Reader.ReadToEnd()
            $Payload = $Body | ConvertFrom-Json
            $Items = if ($Payload.packets) { @($Payload.packets) } else { @($Payload) }
            $Inserted = @()
            foreach ($Pkt in $Items) {
                $Pkt | Add-Member -NotePropertyName "id" -NotePropertyValue $Store.nextPacketId -Force
                $Pkt | Add-Member -NotePropertyName "received_at" -NotePropertyValue ((Get-Date).ToUniversalTime().ToString("o")) -Force
                $Store.nextPacketId++
                $Store.packets = @($Store.packets) + $Pkt
                $Inserted += $Pkt.id
            }
            if (@($Store.packets).Count -gt 400) {
                $Store.packets = @($Store.packets | Select-Object -Last 400)
            }
            Save-Store $Store
            Send-Json $Response ([PSCustomObject]@{ inserted = $Inserted.Count; ids = $Inserted }) 201
            continue
        }

        if ($Path -eq "/api/interventions" -and $Request.HttpMethod -eq "POST") {
            $Reader = New-Object System.IO.StreamReader($Request.InputStream, $Request.ContentEncoding)
            $Body = $Reader.ReadToEnd()
            $Item = $Body | ConvertFrom-Json
            $Item | Add-Member -NotePropertyName "id" -NotePropertyValue $Store.nextInterventionId -Force
            $Item | Add-Member -NotePropertyName "applied_at" -NotePropertyValue ((Get-Date).ToUniversalTime().ToString("o")) -Force
            $Store.nextInterventionId++
            $Store.interventions = @($Store.interventions) + $Item
            Save-Store $Store
            Send-Json $Response ([PSCustomObject]@{ intervention = $Item }) 201
            continue
        }

        if ($Path -eq "/api/reset" -and $Request.HttpMethod -eq "POST") {
            $Store.packets = @()
            $Store.interventions = @()
            Save-Store $Store
            Send-Json $Response ([PSCustomObject]@{ status = "reset" })
            continue
        }

        # Static file serving from docs/
        $RelPath = if ($Path -eq "/") { "index.html" } else { $Path.TrimStart("/").Replace("/", "\") }
        $FullPath = Join-Path $DocsDir $RelPath
        if ((Test-Path $FullPath -PathType Leaf) -and $FullPath.StartsWith($DocsDir)) {
            $Ext = [System.IO.Path]::GetExtension($FullPath).ToLower()
            $Bytes = [System.IO.File]::ReadAllBytes($FullPath)
            $Response.StatusCode = 200
            $Response.ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
            $Response.ContentLength64 = $Bytes.Length
            $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
            $Response.Close()
        } else {
            $Response.StatusCode = 404
            $Bytes = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
            $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
            $Response.Close()
        }
    }
} finally {
    $Listener.Stop()
}
