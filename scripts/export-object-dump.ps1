param(
    [string]$RestUrl = 'http://192.168.1.19:8093',
    [string]$Instance = 'fronius-fake-sm.0',
    [string]$OutFile = (Join-Path $PSScriptRoot '..\docs\object-dump\fronius-fake-sm.0.json'),
    [string]$RepositoriesDir = (Join-Path $PSScriptRoot '..\..\ioBroker.repositories')
)
$ErrorActionPreference = 'Stop'

# /v1/objects returns only states unless type is given; the checker needs every parent object.
$types = 'device', 'channel', 'folder', 'meta', 'state'
$states = Invoke-RestMethod "$RestUrl/v1/states?filter=$Instance.*" -TimeoutSec 30
$collected = @{}
foreach ($t in $types) {
    $objs = Invoke-RestMethod "$RestUrl/v1/objects?filter=$Instance.*&type=$t" -TimeoutSec 30
    foreach ($p in $objs.PSObject.Properties) {
        $obj = $p.Value
        $st = $states.($p.Name)
        if ($t -eq 'state' -and $st) {
            foreach ($k in 'val', 'ack', 'q', 'lc', 'ts', 'from') {
                if ($null -ne $st.$k -or $k -eq 'val') {
                    $obj | Add-Member -NotePropertyName $k -NotePropertyValue $st.$k -Force
                }
            }
        }
        $collected[$p.Name] = $obj
    }
}

$sorted = [ordered]@{}
foreach ($k in ($collected.Keys | Sort-Object)) { $sorted[$k] = $collected[$k] }
$json = $sorted | ConvertTo-Json -Depth 20
$fullOut = [IO.Path]::GetFullPath($OutFile)
[IO.File]::WriteAllText($fullOut, $json, (New-Object Text.UTF8Encoding($false)))
Write-Host "Wrote $($sorted.Count) objects to $fullOut"

$checker = Join-Path $RepositoriesDir 'node_modules\@iobroker\repochecker\lib\objectStructure.js'
if (-not (Test-Path $checker)) {
    Write-Warning "repochecker not found at $checker - run npm ci in ioBroker.repositories to validate"
    exit 0
}
$env:DUMP_FILE = $fullOut
$env:CHECKER = $checker
node -e "const {checkObjectStructure}=require(process.env.CHECKER);const r=checkObjectStructure(require(process.env.DUMP_FILE),'fronius-fake-sm');for(const e of [...r.errors,...r.warnings])console.log(e.code,e.message);console.log('errors',r.errors.length,'warnings',r.warnings.length);process.exit(r.errors.length?1:0)"
exit $LASTEXITCODE
