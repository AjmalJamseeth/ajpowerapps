# One-time IndexNow submission of every page in the live sitemap.
# Run in PowerShell on your PC AFTER the key file is live:
#   https://www.ajpowerapps.com/9770b1ba43439bf31d49fa86fca22864.txt
# Usage:  powershell -ExecutionPolicy Bypass -File scripts\indexnow-submit-all.ps1
$key  = "9770b1ba43439bf31d49fa86fca22864"
$site = "www.ajpowerapps.com"   # canonical host; sitemap URLs use www
[xml]$sm = (Invoke-WebRequest "https://$site/sitemap.xml" -UseBasicParsing).Content
$urls = @($sm.urlset.url.loc)
$body = @{ host = $site; key = $key; keyLocation = "https://$site/$key.txt"; urlList = $urls } | ConvertTo-Json
$r = Invoke-WebRequest "https://api.indexnow.org/indexnow" -Method Post -ContentType "application/json; charset=utf-8" -Body $body -UseBasicParsing
Write-Host "Sent $($urls.Count) URLs - HTTP $($r.StatusCode) (200 or 202 = accepted)"
