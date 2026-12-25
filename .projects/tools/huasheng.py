"""只读取明确的花生字段，避免把媒体链接、会话和账号响应写入 Git。"""

import hashlib
import json
import os
import re
import shutil
import subprocess
from pathlib import Path

from workspace import read_json


def hs(*args):
    home = Path(os.environ.get("HS_HOME", Path.home() / ".hs"))
    binary = home / "bin" / ("hs.exe" if os.name == "nt" else "hs")
    executable = str(binary) if binary.is_file() else shutil.which("hs")
    if not executable:
        raise ValueError("找不到花生 CLI，请先安装 hs")
    result = subprocess.run(
        [executable, *args, "--json", "--deadline", "90"],
        capture_output=True, encoding="utf-8", errors="replace",
        env={**os.environ, "HS_PID_REQUIRED": "1", "HS_NO_UPDATE_CHECK": "1"},
    )
    if result.returncode:
        match = re.search(r'"code":\s*"([A-Z_0-9]+)"', result.stderr)
        code = match.group(1) if match else str(result.returncode)
        raise ValueError(f"hs {' '.join(args[:2])} 失败（{code}），请检查登录和网络")
    return json.loads(result.stdout)


def listing(key, *args):
    result = hs(*args, "--limit", "100")
    total = int(result["total"])
    if total > 100:
        result = hs(*args, "--limit", str(total))
    count = len(result[key]) + len(result.get("folders", []))
    if count < int(result["total"]):
        print(f"注意：{' '.join(args)} 返回不完整，仅核对可见项目，不据此删除记录。")
    return result


def catalog():
    """素材库与编辑上传分别读取，文件夹内项目需要单独查询。"""
    library = listing("materials", "material", "ls")
    items = {}
    folders = {str(f["id"]): f["name"] for f in library["folders"]}

    def collect(response, origin, folder=None):
        for item in response["materials"]:
            if item.get("is_folder"):
                continue
            file_id = str(item["id"])
            items[origin, file_id] = {
                "origin": origin, "id": file_id, "name": item["name"],
                "kind": item.get("kind"), "bytes": item.get("bytes"),
                "status": item.get("status"), "folder": folder,
            }

    collect(library, "library")
    for folder in folders:
        collect(listing("materials", "material", "ls", "--folder", folder), "library", folder)
    collect(listing("materials", "material", "ls", "--uploads"), "upload")
    return items, folders


def fields(source, names):
    return {key: source[key] for key in names.split() if key in source}


def clean_text(text):
    # 用户稿件可能含有签名下载地址，保留正文，不保存这些地址。
    return re.sub(r"https?://[^\s<>\"']+", "[链接已省略]", text, flags=re.I)


def clip_summary(clip):
    summary = fields(clip, "idx clip_id state duration_s footage_s pinned apply_from")
    summary["content"] = clean_text(clip.get("content") or "")
    return summary


def snapshot(pid):
    data = hs("project", "show", pid)
    if str(data["pid"]) != pid:
        raise ValueError("花生返回的项目号与请求不符")
    info = fields(data, "state aspect_ratio clip_count clips_ready")
    info.update(pid=pid, name=clean_text(data.get("name") or ""),
                script=clean_text(data.get("script") or ""))
    if "session" in data:
        info["mode"] = "Flow"
        if data["state"] == "READY":
            timeline = hs("project", "show", pid, "--timeline")
            if str(timeline["pid"]) != pid:
                raise ValueError("时间线 PID 不符")
            info["timeline"] = fields(timeline, "version revision")
        return info, None
    info["mode"] = "标准版"
    clips = []
    if data.get("clip_count") or data["state"] == "READY":
        detail = hs("clip", "ls", "--pid", pid)
        if str(detail["pid"]) != pid:
            raise ValueError("分镜 PID 不符")
        clips = [clip_summary(clip) for clip in detail["clips"]]
        if data.get("clip_count") and len(clips) != data["clip_count"]:
            raise ValueError("项目和分镜数量暂不一致，请稍后重新同步")
    return info, {"pid": pid, "clips": clips}


def digest(data):
    encoded = json.dumps(data, sort_keys=True, ensure_ascii=False).encode()
    return hashlib.sha256(encoded).hexdigest()


def checked_snapshot(path, remote):
    """工具只维护远端快照，手工修改过的记录须先核对。"""
    previous = read_json(path, None)
    if previous is not None:
        expected = previous.pop("_digest", None)
        if expected != digest(previous):
            raise ValueError(f"{path} 有本地修改，保留原文件，请先用 git diff 核对")
        if previous["pid"] != remote["pid"]:
            raise ValueError(f"{path} 属于另一项目")
        if previous.get("mode") and previous["mode"] != remote["mode"]:
            raise ValueError("云端项目模式与本地不一致，保留原记录")
        if previous.get("clips") and not remote.get("clips"):
            raise ValueError("远端分镜列表为空，保留原记录，请核对项目状态")
        if previous.get("script") and not remote.get("script"):
            raise ValueError("远端文稿为空，保留原记录，请核对项目状态")
    return {**remote, "_digest": digest(remote)}
