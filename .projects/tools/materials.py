"""素材以内容去重，保留历史路径，云端关联只按明确 ID 建立。"""

import hashlib
import re
from pathlib import Path

from huasheng import clean_text, hs
from workspace import read_json, safe_path, write_json

MEDIA = set("""
    .mp4 .mov .mkv .webm .avi .m4v .mts .m2ts .mxf .wmv .flv .ts
    .png .jpg .jpeg .webp .gif .heic .heif .bmp .tiff .tif .svg .raw .dng
    .wav .mp3 .flac .aac .m4a .ogg .opus .wma .aiff .srt .ass .vtt
    .psd .ai .aep .prproj .blend .pdf
""".split())
LIBRARY = {".mp4", ".mov", ".mkv", ".webm", ".png", ".jpg", ".jpeg"}


def file_hash(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def scan(root, cache_path):
    """仅本机使用文件属性缓存。上传前独立校验实际内容。"""
    cached = read_json(cache_path, {})
    current = {}
    for parent, folders, files in root.walk(on_error=raise_scan_error):
        folders[:] = sorted(name for name in folders if not name.startswith(".")
                            and not (parent / name).is_junction())
        for name in sorted(files):
            path = parent / name
            if name.startswith(".") or path.suffix.lower() not in MEDIA or path.is_symlink():
                continue
            relative = path.relative_to(root).as_posix()
            stat = path.stat()
            if not path.is_file():
                continue
            stamp = [stat.st_size, stat.st_mtime_ns, stat.st_ino]
            old = cached.get(relative, {})
            sha = old["sha256"] if old.get("stamp") == stamp else file_hash(path)
            current[relative] = {"stamp": stamp, "sha256": sha}
    if current or cached:
        write_json(cache_path, current)
    return current


def raise_scan_error(error):
    raise error


def empty_asset():
    return {"paths": [], "cloud": [], "clip_ids": []}


class Materials:
    def __init__(self, workspace, entry):
        self.path = workspace.record(entry, "materials.json")
        self.root = safe_path(workspace.root, entry.path)
        if not self.root.is_dir():
            raise ValueError(f"未找到项目：{entry.path}")
        self.assets = read_json(self.path, {"assets": []})["assets"]
        self.current = scan(self.root, workspace.record(entry, ".cache/files.json"))
        self.local = {}
        by_hash = {a["sha256"]: a for a in self.assets if a.get("sha256")}
        for relative, item in self.current.items():
            sha = item["sha256"]
            if sha not in by_hash:
                asset = {**empty_asset(), "sha256": sha, "bytes": item["stamp"][0]}
                self.assets.append(asset)
                by_hash[sha] = asset
            asset = by_hash[sha]
            if relative not in asset["paths"]:
                asset["paths"].append(relative)
            self.local[relative] = asset

    def save(self):
        write_json(self.path, {"assets": self.assets})

    def summary(self):
        remote = sum(bool(asset["cloud"]) for asset in self.assets)
        present = {item["sha256"] for item in self.current.values()}
        missing = sum(a.get("sha256") not in present for a in self.assets)
        return (f"素材 {len(self.assets)} 份，已关联 {remote} 份，"
                f"本机存在 {len(present)} 份，未在本机找到 {missing} 份")

    def refresh(self, items):
        for asset in self.assets:
            for saved in asset["cloud"]:
                key = saved["origin"], saved["id"]
                if key[0] == "flow":
                    continue
                if key not in items:
                    print(f"  云端本次未列出 {key[0]} {key[1]}，保留关联")
                    continue
                saved.update(items[key])
                saved["name"] = clean_text(saved["name"])

    def select(self, relative):
        key = relative.replace("\\", "/")
        if key not in self.local:
            raise ValueError("请指定项目内存在的媒体相对路径")
        path = safe_path(self.root, key)
        asset = self.local[key]
        if file_hash(path) != asset["sha256"]:
            raise ValueError("文件内容刚发生变化，请重新扫描")
        return path, asset

    def find(self, origin, file_id):
        for asset in self.assets:
            for saved in asset["cloud"]:
                if (saved["origin"], saved["id"]) == (origin, file_id):
                    return asset
        return None

    def link(self, item, asset=None, clip=None):
        known = self.find(item["origin"], item["id"])
        if asset and known and known is not asset:
            if known.get("sha256"):
                raise ValueError("此 ID 已关联其他内容，请先核对")
            self.assets.remove(known)
            asset["cloud"].extend(known["cloud"])
            asset["clip_ids"].extend(known["clip_ids"])
        if asset and item.get("bytes") and asset["bytes"] != int(item["bytes"]):
            raise ValueError("本地文件大小与云端记录不同，未关联")
        if not known:
            if asset is None:
                asset = empty_asset()
                self.assets.append(asset)
            asset["cloud"].append({**item, "name": clean_text(item["name"])})
        asset = asset or known
        if clip and clip not in asset["clip_ids"]:
            asset["clip_ids"].append(clip)

    def send(self, relative, folder, approved):
        path, asset = self.select(relative)
        if path.suffix.lower() not in LIBRARY:
            raise ValueError("花生素材库不支持这个格式，请保留原件或选用其他方式")
        if any(link["origin"] == "library" for link in asset["cloud"]):
            raise ValueError("本记录已有入库 ID，请先核对，避免重复上传")
        args = ["material", "add", str(path)]
        if folder:
            if not re.fullmatch(r"[0-9]+", folder):
                raise ValueError("文件夹 ID 必须为数字")
            args.extend(["--folder", folder])
        estimate = hs(*args, "--estimate")
        cost = estimate.get("estimated_credits_total")
        if (estimate.get("estimated_credits_partial") or cost is None
                or len(estimate.get("items", [])) != 1):
            raise ValueError("报价不完整，不执行上传")
        print(f"{relative} 预计 {cost} 积分，目标文件夹 {folder or '顶层'}")
        if estimate["items"][0].get("already_id"):
            print("已上传过，请用 link 核对 ID", estimate["items"][0]["already_id"])
            return
        if approved is None:
            return
        if approved != cost or approved < 0:
            raise ValueError("最新报价与授权不一致，未上传")
        if file_hash(path) != asset["sha256"]:
            raise ValueError("报价后文件发生变化，未上传")
        result = hs(*args)
        if result.get("failed") or len(result.get("added", [])) != 1:
            raise ValueError("未确认上传结果，请先查询素材库，勿直接重试")
        added = result["added"][0]
        file_id = str(added["file_id"])
        print(f"入库 ID {file_id}，状态 {added.get('status')}，稍后用 sync 复核")
        self.link({"origin": "library", "id": file_id, "name": path.name,
                   "folder": folder, "status": added.get("status")}, asset)
        self.save()
