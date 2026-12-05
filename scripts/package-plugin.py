#!/usr/bin/env python3
"""Package the built Jellyfin plugin and its license for catalog distribution."""

import argparse
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("destination", type=Path, help="path to the output ZIP")
args = parser.parse_args()

assembly = root / "plugin/bin/Release/net10.0/Jellyfin.Plugin.SettingsSearch.dll"
files = [(path.name, path.read_bytes()) for path in (assembly, root / "LICENSE", root / "NOTICE.md")]
args.destination.parent.mkdir(parents=True, exist_ok=True)
with ZipFile(args.destination, "w") as archive:
    for name, content in files:
        entry = ZipInfo(name)
        entry.create_system = 3  # Unix file permissions
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, content, compress_type=ZIP_DEFLATED)
