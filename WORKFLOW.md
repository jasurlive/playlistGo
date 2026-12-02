this goes into .git/workflows/any-name.yml

```bash
name: keepalive
on:
  schedule:
    - cron: "0 4 * * *"   # 04:00 UTC = 09:00 Tashkent
  workflow_dispatch:
permissions:
  contents: write
env:
  BIRTH: "2024-01-15"   # first commit date
jobs:
  ping:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: |
          DAYS=$(( ( $(date +%s) - $(date -d "$BIRTH" +%s) ) / 86400 ))
          git config user.name "github-actions"
          git config user.email "github-actions@users.noreply.github.com"
          git commit --allow-empty -m "day $DAYS of playlistGo 🎧"
          git push
```