#!/bin/bash
# Vercel 배포를 건너뛸지 정한다(vercel.json 의 ignoreCommand). 0 = 건너뛰기, 1 = 배포.
# 마지막으로 성공한 배포와 비교해서 검사 도구·문서만 바뀌었으면 건너뛴다. 비교할 수 없으면 배포한다.
prev="$VERCEL_GIT_PREVIOUS_SHA"
[ -n "$prev" ] && git cat-file -e "$prev^{commit}" 2>/dev/null || exit 1
git diff --quiet "$prev" HEAD -- . ':(exclude)tools' ':(exclude)docs' ':(exclude).github' ':(exclude)*.md' && exit 0
exit 1
