param(
  [int]$Port = 4188,
  [switch]$OpenBrowser
)

$Root = $PSScriptRoot
$listener = $null
$activePort = $null

foreach ($p in $Port..($Port + 10)) {
  $tryListener = New-Object System.Net.HttpListener
  $tryListener.Prefixes.Add("http://127.0.0.1:$p/")
  try {
    $tryListener.Start()
    $listener = $tryListener
    $activePort = $p
    break
  } catch {
    $tryListener.Close()
  }
}

if (-not $listener) {
  Write-Error "Could not start local server on ports $Port..$($Port + 10)."
  exit 1
}

$url = "http://127.0.0.1:$activePort/"
Write-Host "Serving NAIL BAR website at $url from $Root"

if ($OpenBrowser) {
  Start-Process $url
}

$mimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".webp" = "image/webp"
  ".ico"  = "image/x-icon"
}

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $requestPath = $context.Request.Url.AbsolutePath.TrimStart('/')
    if ([string]::IsNullOrWhiteSpace($requestPath)) {
      $requestPath = "index.html"
    }

    $safeRelative = $requestPath -replace '/', '\'
    $fullPath = Join-Path $Root $safeRelative

    if (Test-Path $fullPath -PathType Container) {
      $fullPath = Join-Path $fullPath "index.html"
    } elseif (-not (Test-Path $fullPath -PathType Leaf) -and -not ($fullPath -match '\.\w+$')) {
      $cleanCandidate = "$fullPath.html"
      if (Test-Path $cleanCandidate -PathType Leaf) {
        $fullPath = $cleanCandidate
      }
    }

    $response = $context.Response
    if (Test-Path $fullPath -PathType Leaf) {
      $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
      $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
      $bytes = [System.IO.File]::ReadAllBytes($fullPath)
      $response.ContentType = $contentType
      $response.ContentLength64 = $bytes.Length
      $response.StatusCode = 200
      $response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $notFound = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
      $response.StatusCode = 404
      $response.ContentType = "text/plain; charset=utf-8"
      $response.ContentLength64 = $notFound.Length
      $response.OutputStream.Write($notFound, 0, $notFound.Length)
    }
    $response.OutputStream.Close()
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
