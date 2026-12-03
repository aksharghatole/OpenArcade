param()
$ErrorActionPreference = 'Stop'
$owner = 'aksharghatole'
$upstream = "https://github.com/$owner/OpenArcade.git"
$items = @(
    @{ Name = 'OpenArcade-BulletHeaven2'; Branch = 'migration/bullet-heaven-2'; Commit = '68267f38fdd5bf83840f7677e5cff52d8b0ddc00' },
    @{ Name = 'OpenArcade-Wesnoth'; Branch = 'migration/wesnoth'; Commit = '9b9ed29a362746582b4193d3749f3f1e4e99a485' },
    @{ Name = 'OpenArcade-SpeedDreams'; Branch = 'migration/speed-dreams'; Commit = 'aaac04e3ec48b95efa87e5df3a081726583cd650' }
)
function Invoke-Checked {
    param([string]$Command, [string[]]$Arguments)
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Command failed with exit code $LASTEXITCODE" }
}
if (!(Get-Command gh -ErrorAction SilentlyContinue) -or !(Get-Command git -ErrorAction SilentlyContinue)) { throw 'Install Git and GitHub CLI first.' }
$login = (gh api user --jq .login)
if ($LASTEXITCODE -ne 0 -or $login -ne $owner) { throw "Run gh auth login for $owner first." }
# Refuse existing repositories; the script never overwrites or deletes remote repositories.
foreach ($item in $items) {
    gh repo view "$owner/$($item.Name)" --json name 2>$null | Out-Null
    if ($LASTEXITCODE -eq 0) { throw "Repository $($item.Name) already exists. Stop and import manually." }
}
$work = Join-Path ([System.IO.Path]::GetTempPath()) ("openarcade-migration-" + [guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $work | Out-Null
foreach ($item in $items) {
    $name = $item.Name
    $source = Join-Path $work $name
    Invoke-Checked git @('clone','--depth','1','--single-branch','--branch',$item.Branch,$upstream,$source)
    Push-Location $source
    try {
        $actual = (git rev-parse HEAD)
        if ($LASTEXITCODE -ne 0 -or $actual -ne $item.Commit) { throw "Unexpected source revision for $name" }
        # Remove only the newly created temporary clone's history; keep game source tree.
        Remove-Item -LiteralPath (Join-Path $source '.git') -Recurse -Force
        Invoke-Checked git @('init','-b','main')
        Invoke-Checked git @('add','--all')
        Invoke-Checked git @('commit','-m','Import prepared standalone OpenArcade game snapshot')
        Invoke-Checked gh @('repo','create',"$owner/$name",'--public','--source','.','--remote','origin','--push')
        Invoke-Checked gh @('api','--method','POST',"repos/$owner/$name/pages",'-f','build_type=workflow')
        # The initial push may start CI before Pages is enabled. Manually dispatch after enabling.
        Invoke-Checked gh @('workflow','run','game.yml','--repo',"$owner/$name",'--ref','main')
    } finally { Pop-Location }
}
Write-Host "Created and seeded repositories. Local migration copies are at $work. Check Actions and grant the ChatGPT GitHub app access to the new repos. The two open-source ports remain diagnostic-only pending review."
