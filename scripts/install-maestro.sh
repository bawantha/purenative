#!/usr/bin/env bash
set -euo pipefail
tooling_dir="${1:-work/tooling}"
maestro_version="cli-2.13.0"
mkdir -p "$tooling_dir"
curl --fail --location --retry 3 --output "$tooling_dir/maestro.zip" "https://github.com/mobile-dev-inc/maestro/releases/download/$maestro_version/maestro.zip"
curl --fail --location --retry 3 --output "$tooling_dir/checksums_sha256.txt" "https://github.com/mobile-dev-inc/maestro/releases/download/$maestro_version/checksums_sha256.txt"
python3 - "$tooling_dir" <<'PY'
import hashlib,sys
from pathlib import Path
root=Path(sys.argv[1])
expected=None
for line in (root/'checksums_sha256.txt').read_text().splitlines():
    fields=line.split()
    if len(fields)>=2 and fields[-1].lstrip('*')=='maestro.zip': expected=fields[0].lower()
if not expected: raise SystemExit('No checksum for maestro.zip in the release manifest')
actual=hashlib.sha256((root/'maestro.zip').read_bytes()).hexdigest()
if actual!=expected: raise SystemExit('Maestro archive checksum mismatch')
print('Maestro archive checksum verified')
PY
unzip -q -o "$tooling_dir/maestro.zip" -d "$tooling_dir"
chmod +x "$tooling_dir/maestro/bin/maestro"
"$tooling_dir/maestro/bin/maestro" --version
