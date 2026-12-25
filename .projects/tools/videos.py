"""在视频工作区根目录运行 python .projects/tools/videos.py --help。"""

import argparse
import re
import sys
from pathlib import Path

import huasheng as cloud
from materials import Materials
from workspace import Workspace, check_label, safe_path, write_json, write_text

ROOT = Path(__file__).resolve().parents[2]


def show(workspace, entry):
    """无需登录即可查看 Git 中的记录和本机文件的对应关系。"""
    workspace.memory(entry, entry.pid)
    assets = Materials(workspace, entry)
    print(f"{entry.name}  {entry.path}  {entry.pid}  {entry.state}")
    print(assets.summary())
    for asset in assets.assets:
        local = [path for path in asset["paths"] if assets.local.get(path) is asset]
        labels = local or asset["paths"][-1:] or [c["name"] for c in asset["cloud"]]
        origin = "本机" if local else "本机无文件"
        print(f"  {', '.join(labels)}  [{origin}]")
        for item in asset["cloud"]:
            print(f"    {item['origin']}  {item['id']}  {item.get('status') or '-'}")
        if asset["clip_ids"]:
            print("    已用分镜", ", ".join(asset["clip_ids"]))


def status(workspace):
    videos = cloud.listing("projects", "project", "ls")
    items, folders = cloud.catalog()
    bound = {e.pid: e for e in workspace.entries.values() if e.pid != "-"}
    seen = set()
    print(f"花生项目 {videos['total']} 个，素材文件夹 {len(folders)} 个，"
          f"素材库和编辑上传共 {len(items)} 条")
    for project in videos["projects"]:
        pid = str(project["pid"])
        seen.add(pid)
        match = bound[pid].path if pid in bound else "待关联"
        print(f"  {pid}  {project['name']}  →  {match}")
    for entry in workspace.entries.values():
        if entry.kind == "项目" and entry.pid not in seen:
            label = "本地筹备" if entry.pid == "-" else "本次未在云端列表找到"
            print(f"  {entry.path}  {entry.pid}  {label}")
    for key, name in folders.items():
        print(f"  文件夹 {key}  {name}")
    for item in items.values():
        print(f"  {item['origin']} {item['id']}  {item['name']}  "
              f"{item['status']}  文件夹 {item['folder'] or '-'}")
    for path in workspace.root.iterdir():
        if path.is_dir() and not path.name.startswith("."):
            if path.name.casefold() not in workspace.entries:
                print(f"  发现未登记目录 {path.name}，先确认是项目还是系列")
            elif workspace.entries[path.name.casefold()].kind == "系列":
                for child in path.iterdir():
                    relative = child.relative_to(workspace.root).as_posix()
                    if child.is_dir() and relative.casefold() not in workspace.entries:
                        print(f"  发现未登记子目录 {relative}")


def sync_one(workspace, entry, inventory=None, pid=None):
    pid = pid or entry.pid
    workspace.verify_pid(entry, pid)
    memory = workspace.memory(entry, pid)
    assets = Materials(workspace, entry)
    records = {}
    if inventory is not None:
        assets.refresh(inventory)
        if pid != "-":
            project, clips = cloud.snapshot(pid)
            state = check_label(project["state"])
            for name, remote in (("project.json", project), ("clips.json", clips)):
                if remote is not None:
                    path = workspace.record(entry, name)
                    records[path] = cloud.checked_snapshot(path, remote)
            entry.state = state
            entry.pid = pid
    for path, data in records.items():
        write_json(path, data)
    assets.save()
    write_text(safe_path(workspace.root, f"{entry.path}/AGENTS.md"), memory)
    workspace.save()
    print(f"{entry.path}  {entry.pid}  {entry.state}  {assets.summary()}")


def sync(workspace, args):
    if getattr(args, "pid", None) and not args.path:
        raise ValueError("--pid 需要指定本地项目目录")
    projects = [e for e in workspace.entries.values() if e.kind == "项目"]
    if args.path:
        projects = [workspace.get(args.path)]
    if not projects:
        print("本地尚无项目。用 status 查看云端，用 init 登记本地项目。")
        return
    inventory = cloud.catalog()[0] if args.command == "sync" else None
    for entry in projects:
        sync_one(workspace, entry, inventory, getattr(args, "pid", None))


def link(workspace, entry, assets, args):
    if args.clip and (entry.pid == "-" or not re.fullmatch(r"[0-9]{9}", args.clip)):
        raise ValueError("记录分镜请先关联 PID，并使用 9 位 clip_id")
    if not re.fullmatch(r"[0-9]+", args.id):
        raise ValueError("请填写数字 ID")
    asset = assets.select(args.file)[1] if args.file else None
    if args.source == "flow":
        if not asset or entry.pid == "-":
            raise ValueError("登记 Flow 附件需要已关联项目及 --file")
        item = {"origin": "flow", "id": args.id, "name": args.file, "status": "手工登记"}
    else:
        inventory, _ = cloud.catalog()
        item = inventory.get((args.source, args.id))
        if item is None:
            raise ValueError("指定来源中没有该 ID，请检查 status")
    assets.link(item, asset, args.clip)
    assets.save()
    print(f"{entry.path}  {assets.summary()}")


def parser():
    cli = argparse.ArgumentParser(description="花生视频项目和素材记录")
    commands = cli.add_subparsers(dest="command", required=True)
    commands.add_parser("status", help="只读盘点花生项目和素材，显示未关联项目")
    detail = commands.add_parser("show", help="离线查看一个项目的本机文件、云端 ID 和分镜引用")
    detail.add_argument("path")
    create = commands.add_parser("init", help="登记本地项目，按需建立系列和记忆")
    create.add_argument("path")
    create.add_argument("--name", help="项目显示名，默认使用目录名")
    create.add_argument("--alias", help="常用别名")
    for cmd, help_text in (("scan", "离线盘点本地素材"), ("sync", "扫描并拉取已关联项目快照")):
        sub = commands.add_parser(cmd, help=help_text)
        sub.add_argument("path", nargs="?", help="省略时处理全部本地项目")
        if cmd == "sync":
            sub.add_argument("--pid", help="关联现有花生项目，必须明确项目目录")
    attach = commands.add_parser("link", help="登记已有素材 ID，不上传")
    attach.add_argument("path")
    attach.add_argument("id")
    attach.add_argument("--source", choices=["library", "upload", "flow"], default="library")
    attach.add_argument("--file", help="可选的项目内素材相对路径")
    attach.add_argument("--clip", help="已实际使用该素材的稳定分镜 ID")
    for cmd, help_text in (("quote", "只查询指定文件入库价格"), ("upload", "核价并上传一个文件")):
        sub = commands.add_parser(cmd, help=help_text)
        sub.add_argument("path")
        sub.add_argument("file", help="项目内素材相对路径")
        sub.add_argument("--folder", help="花生素材库文件夹 ID")
        if cmd == "upload":
            sub.add_argument("--approve-credits", required=True, type=int, help="同意的确切积分数")
    return cli


def run(root, args):
    workspace = Workspace(root)
    if args.command == "status":
        status(workspace)
    elif args.command == "show":
        show(workspace, workspace.get(args.path))
    elif args.command == "init":
        workspace.init(args.path, args.name, args.alias)
        sync_one(workspace, workspace.get(args.path))
    elif args.command in ("scan", "sync"):
        sync(workspace, args)
    else:
        entry = workspace.get(args.path)
        workspace.memory(entry, entry.pid)
        assets = Materials(workspace, entry)
        if args.command == "link":
            link(workspace, entry, assets, args)
        else:
            assets.send(args.file, args.folder, getattr(args, "approve_credits", None))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    try:
        run(ROOT, parser().parse_args())
    except (OSError, ValueError, KeyError, TypeError) as error:
        print(f"操作中止：{error}", file=sys.stderr)
        sys.exit(1)
