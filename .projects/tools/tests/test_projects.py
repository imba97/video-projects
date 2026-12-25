import io
import subprocess
import sys
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

TOOLS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(TOOLS))

import huasheng
import videos
from workspace import Workspace, read_json

PID = "123456789012345"


class Projects(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.index = self.root / "AGENTS.md"
        source = (TOOLS.parents[1] / "AGENTS.md").read_text(encoding="utf-8")
        before, rest = source.split("<!-- projects:start -->")
        table, after = rest.split("<!-- projects:end -->")
        header = "\n".join(table.strip().splitlines()[:2])
        self.index.write_text(
            before + "<!-- projects:start -->\n" + header + "\n<!-- projects:end -->" + after,
            encoding="utf-8",
        )
        self.path = "漫游/第一集"
        self.mirror = self.root / ".projects" / self.path
        self.memory = self.root / self.path / "AGENTS.md"
        self.invoke("init", self.path, "--alias", "第一站")

    def invoke(self, *args):
        with redirect_stdout(io.StringIO()) as output:
            videos.run(self.root, videos.parser().parse_args(args))
        return output.getvalue()

    def test_init_preserves_notes_and_rebuilds_mirror(self):
        self.memory.write_text("# 手写\n保留原声\n", encoding="utf-8")
        self.invoke("init", self.path)
        first = self.index.read_bytes()
        self.invoke("init", self.path)
        self.assertEqual(first, self.index.read_bytes())
        self.assertIn("保留原声", self.memory.read_text(encoding="utf-8"))
        self.assertTrue((self.root / "漫游/AGENTS.md").is_file())
        self.assertTrue((self.mirror / "materials.json").is_file())
        self.assertEqual(Workspace(self.root).get(self.path).alias, "第一站")

    def test_no_path_escape_or_nested_projects(self):
        for bad in ("../逃逸", "/root", "D:\\temp", "系列/../文件", "a|b", "tools", ".git"):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                self.invoke("init", bad)
        with self.assertRaises(ValueError):
            self.invoke("init", "漫游")

    @patch("huasheng.catalog", return_value=({}, {}))
    @patch("huasheng.hs")
    def test_cloud_update_and_conflict(self, hs, _):
        def respond(*args):
            if args[:2] == ("project", "show"):
                self.assertEqual(args[2], PID)
                return {"pid": PID, "script": "第一幕", "state": "READY", "clip_count": 1,
                        "project_url": "https://secret", "name": "小巷"}
            self.assertEqual(args, ("clip", "ls", "--pid", PID))
            return {"pid": PID, "clips": [{"clip_id": 123456789, "duration_s": 3,
                    "content": "开场 https://secret", "preview_url": "https://secret"}]}
        hs.side_effect = respond
        self.invoke("sync", self.path, "--pid", PID)
        self.assertIn(PID, self.memory.read_text(encoding="utf-8"))
        self.assertEqual(Workspace(self.root).get(self.path).state, "READY")
        original = {p: p.read_bytes() for p in self.mirror.glob("*.json")}
        self.invoke("sync")
        self.assertEqual(original, {p: p.read_bytes() for p in original})
        self.assertNotIn(b"secret", b"".join(original.values()))
        clips = self.mirror / "clips.json"
        self.assertEqual(read_json(clips, {})["clips"][0]["clip_id"], 123456789)
        clips.write_text(clips.read_text(encoding="utf-8").replace("开场", "手改"), encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "本地修改"):
            self.invoke("sync")
        self.assertIn("手改", clips.read_text(encoding="utf-8"))
        self.invoke("init", "另一期")
        with self.assertRaisesRegex(ValueError, "已用于"):
            self.invoke("sync", "另一期", "--pid", PID)
        with self.assertRaisesRegex(ValueError, "已关联"):
            self.invoke("sync", self.path, "--pid", "999999999999999")

    @patch("huasheng.hs")
    def test_flow_snapshot_keeps_revision_without_media_links(self, hs):
        hs.side_effect = [
            {"pid": PID, "session": {}, "state": "READY"},
            {"pid": PID, "revision": 4, "version": 3, "timeline": {"url": "secret"}},
        ]
        info, clips = huasheng.snapshot(PID)
        self.assertIsNone(clips)
        self.assertEqual(info["timeline"], {"revision": 4, "version": 3})
        self.assertNotIn("secret", str(info))

    @patch("huasheng.catalog", return_value=({}, {}))
    @patch("huasheng.hs", side_effect=ValueError("PROJECT_NOT_FOUND"))
    def test_cloud_error_leaves_local_state_intact(self, hs, _):
        before = self.index.read_bytes(), self.memory.read_bytes()
        with self.assertRaisesRegex(ValueError, "PROJECT_NOT_FOUND"):
            self.invoke("sync", self.path, "--pid", PID)
        self.assertEqual(before, (self.index.read_bytes(), self.memory.read_bytes()))

    def test_git_allowlist(self):
        def git(*args):
            return subprocess.check_output(["git", *args], cwd=self.root)

        git("init", "-q")
        (self.root / ".gitignore").write_bytes((TOOLS.parents[1] / ".gitignore").read_bytes())
        keep = {"AGENTS.md", ".gitignore", "漫游/AGENTS.md", "漫游/第一集/AGENTS.md",
                ".projects/漫游/第一集/materials.json", ".projects/漫游/第一集/文稿.md",
                ".projects/独立/project.json", ".projects/独立/clips.json"}
        excluded = {"漫游/第一集/原片.mp4", "漫游/第一集/图/样张.PNG", ".env", ".hs/credentials.json",
                    ".projects/漫游/第一集/.cache/files.json", ".projects/独立/exports/project.json",
                    ".projects/独立/log.txt", ".projects/漫游/第一集/签名链接.json", "素材.zip"}
        for name in keep | excluded:
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.touch()
        files = git("ls-files", "-o", "--exclude-standard", "-z").decode().strip("\0").split("\0")
        self.assertEqual(set(files), keep)
