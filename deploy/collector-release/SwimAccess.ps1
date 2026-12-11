#requires -Version 7.3
param([switch]$Remove,[switch]$CheckOnly)
$ErrorActionPreference="Stop"
$c=Get-Content -Raw (Join-Path $PSScriptRoot '../../reports/collection-ssh.json') | ConvertFrom-Json
$src=$PSScriptRoot
$helper=(Get-Content -Raw "$src/swim-control.py").TrimEnd()
$tests=(Get-Content -Raw "$src/test_swim_control.py").TrimEnd()
$body=@'
set -eu
umask 077
cd /
work=$(mktemp -d)
trap 'rm -f -- "$work/swim-control.py" "$work/test.py" "$work/rule"; rmdir "$work"' EXIT
cat >"$work/swim-control.py" <<'PYTHON'
HELPER
PYTHON
cat >"$work/test.py" <<'PYTHON'
TESTS
PYTHON
if [ MODE = check ]; then /usr/bin/python3 -IS "$work/test.py"; fi
if [ MODE = check ]; then exit 0; fi
helper=/usr/local/sbin/voltura-swim-control
rule=/etc/sudoers.d/voltura-swim-control
echo 'SWIMUSER ALL=(root) NOPASSWD: NOSETENV: /usr/local/sbin/voltura-swim-control ""' >"$work/rule"
chmod 0440 "$work/rule"
if [ MODE = remove ]; then
  cmp "$work/rule" "$rule"
  cmp "$work/swim-control.py" "$helper"
  rm -- "$rule" "$helper"
  /usr/sbin/visudo -c
  exit
fi
/usr/sbin/visudo -cf "$work/rule"
/usr/sbin/visudo -c
test ! -e "$helper" && test ! -L "$helper" || exit 1
test ! -e "$rule" && test ! -L "$rule" || exit 1
install -m 0755 -o root -g root "$work/swim-control.py" "$helper"
install -m 0440 -o root -g root "$work/rule" "$rule" || { rm -- "$helper"; exit 1; }
/usr/sbin/visudo -c || { rm -- "$rule" "$helper"; exit 1; }
echo "Swim control installed."
'@
$mode=if($CheckOnly){"check"}elseif($Remove){"remove"}else{"install"}
if($c.destination -cnotmatch '^([a-z_][a-z0-9_-]{0,30})@[A-Za-z0-9.-]+$'){throw "Expected a local Linux username and host"}
$body=$body.Replace("SWIMUSER",$Matches[1]).Replace("MODE",$mode).Replace("HELPER",$helper).Replace("TESTS",$tests).Replace([string][char]13,"")
$quoted="'"+$body.Replace("'","'\''")+"'"
$remote=if($CheckOnly){"/bin/bash -c $quoted"}else{"sudo -k /bin/bash -c $quoted"}
Write-Host "Swim only ($mode). Six refresh services and timers, plus fixed SQLite, Poppler, Tesseract and venv packages. No passwords saved."
Write-Host "Review $src/swim-control.py before installing."
& $c.ssh -t -i $c.key -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o BatchMode=yes -o ConnectTimeout=6 $c.destination $remote
if($LASTEXITCODE){throw "Swim $mode failed"}
