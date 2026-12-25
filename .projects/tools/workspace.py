"""本地索引和记忆。名称由人维护，工具只更新必要的关联字段。"""

import json
import os
import re
import tempfile
from dataclasses import dataclass
from pathlib import Path

START = "<!-- projects:start -->"
END = "<!-- projects:end -->"
RESERVED = {"tools", "tmp", "previews", "exports", "__pycache__", "readme.md", "agents.md"}


def check_label(text):
    if not text.strip() or text != text.strip() or re.search(r"[|\r\n\x00-\x1f]", text):
        raise ValueError(f"索引字段不能为空或包含竖线、换行或首尾空格：{text!r}")
    return text


def directory(value):
    path = value.replace("\\", "/").rstrip("/")
    pieces = path.split("/")
    if len(pieces) not in (1, 2):
        raise ValueError("目录只支持 项目 或 系列/项目")
    for name in pieces:
        check_label(name)
        if (name.startswith(".") or name.endswith(".") or name.casefold() in RESERVED
                or re.search(r'[<>:"?*]', name) or Path(name).is_reserved()):
            raise ValueError(f"不可使用这个目录名：{name}")
    return path


def safe_path(base, relative):
    current = base
    for part in Path(relative).parts:
        current = current / part
        if current.is_symlink() or current.is_junction():
            raise ValueError(f"不操作链接目录或文件：{current}")
    if not current.resolve().is_relative_to(base.resolve()):
        raise ValueError(f"路径超出工作区：{relative}")
    return current


def write_text(path, text):
    """避免只因行尾差异重写文件，原子替换单个文件。"""
    if path.is_symlink():
        raise ValueError(f"不写入链接：{path}")
    if path.exists() and path.read_text(encoding="utf-8") == text:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False, mode="w",
                                     encoding="utf-8", newline="\n") as temp:
        try:
            temp.write(text)
            temp.close()
            os.replace(temp.name, path)
        finally:
            temp.close()
            Path(temp.name).unlink(missing_ok=True)


def read_json(path, default):
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path, data):
    write_text(path, json.dumps(data, ensure_ascii=False, indent=2) + "\n")


@dataclass
class Entry:
    name: str
    alias: str
    kind: str
    series: str
    path: str
    pid: str = "-"
    state: str = "筹备中"

    def row(self):
        return "| " + " | ".join(map(check_label, vars(self).values())) + " |"


class Workspace:
    def __init__(self, root):
        self.root = root.resolve()
        self.mirror = safe_path(self.root, ".projects")
        self.index = safe_path(self.root, "AGENTS.md")
        text = self.index.read_text(encoding="utf-8")
        if text.count(START) != 1 or text.count(END) != 1:
            raise ValueError("总索引边界缺失或重复")
        self.prefix, table = text.split(START)
        table, self.suffix = table.split(END)
        lines = table.strip().splitlines()
        self.header = lines[:2]
        if len(lines) < 2 or "花生 PID" not in lines[0]:
            raise ValueError("请核对总索引表头")
        self.entries = {}
        for line in lines[2:]:
            cells = [check_label(c.strip()) for c in line.strip().strip("|").split("|")]
            if len(cells) != 7:
                raise ValueError(f"索引应为七列：{line}")
            entry = Entry(*cells)
            entry.path = directory(entry.path)
            key = entry.path.casefold()
            if key in self.entries or entry.kind not in {"项目", "系列"}:
                raise ValueError(f"重复目录或未知类型：{entry.path}")
            self.entries[key] = entry
        for entry in self.entries.values():
            self.verify_pid(entry, entry.pid)
            if "/" in entry.path:
                parent = self.entries.get(entry.path.split("/")[0].casefold())
                if not parent or parent.kind != "系列" or entry.kind != "项目":
                    raise ValueError(f"缺少所属系列或目录层级不符：{entry.path}")

    def verify_pid(self, entry, pid):
        if pid == "-":
            return
        if not re.fullmatch(r"[0-9]{15}", pid) or entry.kind == "系列":
            raise ValueError("只有项目能关联花生的 15 位 PID")
        if entry.pid not in ("-", pid):
            raise ValueError(f"{entry.path} 已关联 {entry.pid}，请先核对")
        for other in self.entries.values():
            if other is not entry and other.pid == pid:
                raise ValueError(f"该 PID 已用于 {other.path}")

    def save(self):
        rows = [item.row() for item in self.entries.values()]
        table = "\n".join([START, *self.header, *rows, END])
        write_text(self.index, self.prefix + table + self.suffix)

    def record(self, entry, filename):
        return safe_path(self.mirror, f"{entry.path}/{filename}")

    def get(self, value):
        entry = self.entries.get(directory(value).casefold())
        if not entry or entry.kind != "项目":
            raise ValueError(f"未登记项目 {value}，请检查路径或先 init")
        return entry

    def init(self, value, name=None, alias=None):
        path = directory(value)
        leaf = path.split("/")[-1]
        name = check_label(name or leaf)
        alias = check_label(alias or "-")
        if "/" in path:
            parent = path.split("/")[0]
            self.add(Entry(parent, "-", "系列", "-", parent, "-", "-"))
            series = self.entries[parent.casefold()].name
        else:
            series = "-"
        self.add(Entry(name, alias, "项目", series, path))
        self.save()

    def add(self, entry):
        key = entry.path.casefold()
        existing = self.entries.get(key)
        if existing:
            if existing.kind != entry.kind or existing.path != entry.path:
                raise ValueError(f"目录已登记为 {existing.kind}：{existing.path}")
            entry = existing
        memory = safe_path(self.root, entry.path + "/AGENTS.md")
        mirror = safe_path(self.mirror, entry.path)
        mirror.mkdir(exist_ok=True, parents=True)
        if not memory.exists():
            title = f"# {entry.name}\n\n- 别名：{entry.alias}\n"
            if entry.kind == "项目":
                title += f"- 所属系列：{entry.series}\n- 花生 PID：{entry.pid}\n"
            write_text(memory, title + "\n## 创作细节\n\n## 要做\n\n## 不要做\n\n## 决定与进度\n")
        self.entries[key] = entry

    def memory(self, entry, pid):
        path = safe_path(self.root, entry.path + "/AGENTS.md")
        if not path.is_file():
            raise ValueError(f"项目目录或记忆缺失，请先排查改名或移动：{entry.path}")
        text = path.read_text(encoding="utf-8")
        pattern = r"(?m)^- 花生 PID：([^\n]+)$"
        ids = re.findall(pattern, text)
        line = f"- 花生 PID：{pid}"
        if not ids:
            return text.rstrip() + "\n\n" + line + "\n"
        if len(ids) != 1 or ids[0] not in ("-", pid):
            raise ValueError(f"{entry.path} 的记忆和索引 PID 冲突")
        return re.sub(pattern, line, text)
