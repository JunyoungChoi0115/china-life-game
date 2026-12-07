$ErrorActionPreference = "Stop"

$PatchPath = Join-Path $PSScriptRoot "modern_campus_integration.patch"
if (-not (Test-Path $PatchPath)) {
    throw "modern_campus_integration.patch 파일을 이 스크립트와 같은 폴더에 넣어 주세요."
}

# 기존 작업물을 덮어쓰지 않도록 작업 트리가 깨끗한지 먼저 확인
$changes = git status --porcelain
if ($LASTEXITCODE -ne 0) { throw "Git 저장소가 아니거나 Git 상태를 확인할 수 없습니다." }
if ($changes) {
    throw "커밋하지 않은 변경사항이 있습니다. 먼저 커밋하거나 stash한 뒤 다시 실행해 주세요."
}

# main에서 실행하면 통합용 브랜치를 자동 생성
$currentBranch = (git branch --show-current).Trim()
if ($LASTEXITCODE -ne 0) { throw "현재 브랜치를 확인할 수 없습니다." }

$targetBranch = "integration/modern-campus-unification"
if ($currentBranch -eq "main" -or $currentBranch -eq "master") {
    $branchExists = git branch --list $targetBranch
    if ($branchExists) {
        git switch $targetBranch
    } else {
        git switch -c $targetBranch
    }
    if ($LASTEXITCODE -ne 0) { throw "통합 브랜치 생성/전환에 실패했습니다." }
} else {
    Write-Host "현재 브랜치 '$currentBranch'에서 작업합니다."
}

# 적용 가능 여부를 먼저 검사한 뒤 실제 적용
git apply --check $PatchPath
if ($LASTEXITCODE -ne 0) {
    throw "패치 적용 전 검사에 실패했습니다. 저장소가 기준 버전과 다른지 확인해 주세요."
}

git apply $PatchPath
if ($LASTEXITCODE -ne 0) { throw "패치 적용에 실패했습니다." }

git diff --check
if ($LASTEXITCODE -ne 0) { throw "공백/패치 형식 검사에 실패했습니다. 변경사항을 확인해 주세요." }

npm run check
if ($LASTEXITCODE -ne 0) {
    Write-Warning "게임 데이터 검사에서 오류가 발견됐습니다. 아직 커밋하지 말고 오류를 확인해 주세요."
    exit 1
}

Write-Host ""
Write-Host "통합 패치 적용 및 게임 데이터 검사가 완료됐습니다."
git status --short
git diff --stat
