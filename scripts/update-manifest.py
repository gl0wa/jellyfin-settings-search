#!/usr/bin/env python3
"""Add or replace a version entry in manifest.json for a packaged release."""

import argparse
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("zip", type=Path, help="packaged plugin ZIP")
parser.add_argument("--version", required=True, help="release version, e.g. 0.3.0")
parser.add_argument("--target-abi", required=True, help="minimum Jellyfin ABI, e.g. 12.0.0.0")
parser.add_argument("--url", required=True, help="public download URL of the ZIP")
args = parser.parse_args()

# The changelog for this version is its CHANGELOG.md section, flattened for the catalog.
changelog = (root / "CHANGELOG.md").read_text()
section = re.search(rf"^## {re.escape(args.version)}\n(.*?)(?=^## |\Z)", changelog, re.M | re.S)
if not section:
    raise SystemExit(f"CHANGELOG.md has no section for {args.version}")

manifest_path = root / "manifest.json"
manifest = json.loads(manifest_path.read_text())
assembly_version = f"{args.version}.0"
entry = {
    "version": assembly_version,
    "changelog": section.group(1).strip(),
    "targetAbi": args.target_abi,
    "sourceUrl": args.url,
    "checksum": hashlib.md5(args.zip.read_bytes()).hexdigest(),
    "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
}
versions = [v for v in manifest[0]["versions"] if v["version"] != assembly_version]
manifest[0]["versions"] = [entry, *versions]
manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")
print(f"manifest.json: {assembly_version} -> {entry['checksum']}")
