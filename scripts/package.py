#!/usr/bin/env python3
"""将网站打成可直接解压部署的 ZIP。"""
import argparse
import os
from pathlib import Path
import subprocess
import tempfile
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


ROOT = Path(__file__).resolve().parents[1]


def package(output):
    patterns = ["assets/", ":(top,glob)*.html", ":(top,glob)*.css", ":(top,glob)*.js"]
    paths = subprocess.check_output(
        ["git", "ls-files", "-co", "--exclude-standard", "-z", "--", *patterns], cwd=ROOT
    )
    files = sorted({os.fsdecode(item) for item in paths.split(b"\0") if item})
    if "index.html" not in files:
        raise SystemExit("缺少入口 index.html")
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=output.parent, delete=False) as staging:
        temporary = Path(staging.name)
    try:
        with ZipFile(temporary, "w") as archive:
            for name in files:
                source = ROOT / name
                if not source.exists():
                    # git 可能仍记录刚在工作区删除的文件。
                    continue
                if source.is_symlink() or ROOT not in source.resolve().parents:
                    raise ValueError(f"请将素材保存为项目内的普通文件：{name}")
                entry = ZipInfo(name)
                entry.external_attr = 0o100644 << 16
                archive.writestr(entry, source.read_bytes(), compress_type=ZIP_DEFLATED)
        with ZipFile(temporary) as archive:
            if "index.html" not in archive.namelist() or archive.testzip():
                raise ValueError("网站压缩包校验失败")
            count = len(archive.namelist())
        temporary.replace(output)
        print(f"已打包 {count} 个文件，{output.stat().st_size:,} 字节：{output}")
    finally:
        temporary.unlink(missing_ok=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "dist" / "huli-portfolio.zip")
    package(parser.parse_args().output.resolve())
