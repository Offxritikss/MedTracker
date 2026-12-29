param(
  [int]$Port = 8787,
  [switch]$NoBrowser
)

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$Root = $PSScriptRoot

function Read-DotEnvKey {
  param([string]$FilePath, [string]$KeyName)
  if (-not (Test-Path $FilePath)) { return '' }
  $lines = Get-Content -Path $FilePath -Encoding UTF8
  foreach ($line in $lines) {
    $trimmed = $line.Trim()
    if (-not $trimmed -or $trimmed.StartsWith('#')) { continue }
    $idx = $trimmed.IndexOf('=')
    if ($idx -le 0) { continue }
    $k = $trimmed.Substring(0, $idx).Trim()
    $v = $trimmed.Substring($idx + 1).Trim()
    if (($v.StartsWith('"') -and $v.EndsWith('"')) -or ($v.StartsWith("'") -and $v.EndsWith("'"))) {
      $v = $v.Substring(1, $v.Length - 2)
    }
    if ($k -eq $KeyName) { return $v }
  }
  return ''
}

function Get-ServerGroqKey {
  $envVal = [Environment]::GetEnvironmentVariable('GROQ_API_KEY')
  if ($envVal -and $envVal.Trim()) { return $envVal.Trim() }
  return (Read-DotEnvKey -FilePath (Join-Path $Root '.env') -KeyName 'GROQ_API_KEY')
}

function Send-JsonResponse {
  param(
    [System.Net.HttpListenerResponse]$Response,
    [int]$StatusCode,
    [string]$JsonBody
  )
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($JsonBody)
  $Response.StatusCode = $StatusCode
  $Response.ContentType = 'application/json; charset=utf-8'
  $Response.ContentLength64 = $bytes.Length
  $Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $Response.OutputStream.Close()
}

$AllowedStatic = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.svg'  = 'image/svg+xml'
  '.png'  = 'image/png'
  '.ico'  = 'image/x-icon'
  '.json' = 'application/json; charset=utf-8'
}

$Prefix = "http://localhost:$Port/"
$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

Write-Host ""
Write-Host "  MedCheck is running at $Prefix" -ForegroundColor Green
$hasKey = [bool](Get-ServerGroqKey)
if ($hasKey) {
  Write-Host "  Groq API key detected in .env / environment." -ForegroundColor Cyan
} else {
  Write-Host "  No GROQ_API_KEY in .env yet (you can paste it in Settings or create .env)." -ForegroundColor Yellow
}
Write-Host "  Press Ctrl+C to stop the server." -ForegroundColor DarkGray
Write-Host ""

if (-not $NoBrowser) {
  Start-Process $Prefix | Out-Null
}

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $Req = $Context.Request
    $Res = $Context.Response
    $Path = $Req.Url.AbsolutePath

    try {
      if ($Req.HttpMethod -eq 'OPTIONS') {
        $Res.StatusCode = 204
        $Res.OutputStream.Close()
        continue
      }

      if ($Path -eq '/api/status' -and $Req.HttpMethod -eq 'GET') {
        $envReady = [bool](Get-ServerGroqKey)
        $statusObj = @{ proxy = $true; hasEnvKey = $envReady } | ConvertTo-Json -Compress
        Send-JsonResponse -Response $Res -StatusCode 200 -JsonBody $statusObj
        continue
      }

      if ($Path -eq '/api/sync') {
        $syncObj = @{ configured = $false } | ConvertTo-Json -Compress
        Send-JsonResponse -Response $Res -StatusCode 200 -JsonBody $syncObj
        continue
      }

      if ($Path -eq '/api/groq' -and $Req.HttpMethod -eq 'POST') {
        $headerKey = $Req.Headers['X-Groq-Api-Key']
        $apiKey = if ($headerKey -and $headerKey.Trim()) { $headerKey.Trim() } else { Get-ServerGroqKey }
        if (-not $apiKey) {
          $errJson = @{ error = @{ message = 'Missing Groq API key. Add it in Groq AI & Settings or set GROQ_API_KEY in .env.' } } | ConvertTo-Json -Compress -Depth 3
          Send-JsonResponse -Response $Res -StatusCode 400 -JsonBody $errJson
          continue
        }

        $reader = New-Object System.IO.StreamReader($Req.InputStream, [System.Text.Encoding]::UTF8)
        $bodyText = $reader.ReadToEnd()
        $reader.Close()

        $bodyBytes = [System.Text.Encoding]::UTF8.GetBytes($bodyText)
        $groqReq = [System.Net.HttpWebRequest]::Create('https://api.groq.com/openai/v1/chat/completions')
        $groqReq.Method = 'POST'
        $groqReq.ContentType = 'application/json'
        $groqReq.Headers.Add('Authorization', "Bearer $apiKey")
        $groqReq.Timeout = 45000
        $groqReq.ContentLength = $bodyBytes.Length

        $reqStream = $groqReq.GetRequestStream()
        $reqStream.Write($bodyBytes, 0, $bodyBytes.Length)
        $reqStream.Close()

        try {
          $groqRes = [System.Net.HttpWebResponse]$groqReq.GetResponse()
          $resReader = New-Object System.IO.StreamReader($groqRes.GetResponseStream(), [System.Text.Encoding]::UTF8)
          $respText = $resReader.ReadToEnd()
          $resReader.Close()
          $code = [int]$groqRes.StatusCode
          $groqRes.Close()
          Send-JsonResponse -Response $Res -StatusCode $code -JsonBody $respText
        } catch [System.Net.WebException] {
          $errRes = $_.Exception.Response
          if ($errRes) {
            $errStream = New-Object System.IO.StreamReader($errRes.GetResponseStream(), [System.Text.Encoding]::UTF8)
            $errText = $errStream.ReadToEnd()
            $errStream.Close()
            $errCode = [int]$errRes.StatusCode
            $errRes.Close()
            if (-not $errText) {
              $errText = @{ error = @{ message = $_.Exception.Message } } | ConvertTo-Json -Compress -Depth 3
            }
            Send-JsonResponse -Response $Res -StatusCode $errCode -JsonBody $errText
          } else {
            $errText = @{ error = @{ message = $_.Exception.Message } } | ConvertTo-Json -Compress -Depth 3
            Send-JsonResponse -Response $Res -StatusCode 502 -JsonBody $errText
          }
        }
        continue
      }

      # Static file serving
      if ($Path -eq '/' -or $Path -eq '') { $Path = '/index.html' }
      $relPath = $Path.TrimStart('/').Replace('/', [System.IO.Path]::DirectorySeparatorChar)
      if ($relPath.Contains('..')) {
        $Res.StatusCode = 403
        $Res.OutputStream.Close()
        continue
      }

      $fullRoot = [System.IO.Path]::GetFullPath($Root)
      $fullPath = [System.IO.Path]::GetFullPath((Join-Path $fullRoot $relPath))
      if (-not $fullPath.StartsWith($fullRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
        $Res.StatusCode = 403
        $Res.OutputStream.Close()
        continue
      }

      $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
      if (-not $AllowedStatic.ContainsKey($ext) -or -not (Test-Path $fullPath -PathType Leaf)) {
        $Res.StatusCode = 404
        $Res.OutputStream.Close()
        continue
      }

      $fileBytes = [System.IO.File]::ReadAllBytes($fullPath)
      $Res.StatusCode = 200
      $Res.ContentType = $AllowedStatic[$ext]
      $Res.ContentLength64 = $fileBytes.Length
      $Res.OutputStream.Write($fileBytes, 0, $fileBytes.Length)
      $Res.OutputStream.Close()
    } catch {
      try {
        $fallback = @{ error = @{ message = $_.Exception.Message } } | ConvertTo-Json -Compress -Depth 3
        Send-JsonResponse -Response $Res -StatusCode 500 -JsonBody $fallback
      } catch {}
    }
  }
} finally {
  if ($Listener.IsListening) { $Listener.Stop() }
  $Listener.Close()
}
