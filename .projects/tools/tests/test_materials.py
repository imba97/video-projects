import io
import sys
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import huasheng
import videos
from materials import Materials
from workspace import Workspace


class MaterialsTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        (self.root / "AGENTS.md").write_text(
            "<!-- projects:start -->\n| 花生 PID |\n| --- |\n<!-- projects:end -->\n",
            encoding="utf-8",
        )
        self.workspace = Workspace(self.root)
        self.workspace.init("样片")
        self.entry = self.workspace.get("样片")
        self.file = self.root / "样片/街口.mp4"
        self.file.write_bytes(b"sample")
        self.remote = {"origin": "library", "id": "123", "name": "街口.mp4", "bytes": 6}
        self.estimate = {"items": [{}], "estimated_credits_total": 6}

    def assets(self):
        return Materials(self.workspace, self.entry)

    def test_same_content_rename_copy_and_missing_file(self):
        data = self.assets()
        data.link(self.remote, data.local["街口.mp4"], "123456789")
        data.save()
        renamed = self.file.rename(self.file.with_name("航拍.mp4"))
        self.file.write_bytes(renamed.read_bytes())
        data = self.assets()
        self.assertEqual(len(data.assets), 1)
        self.assertEqual(len(data.local), 2)
        data.save()
        renamed.unlink()
        self.file.unlink()
        data = self.assets()
        data.refresh({})
        self.assertEqual(data.assets[0]["clip_ids"], ["123456789"])
        self.assertEqual(data.assets[0]["cloud"][0]["id"], "123")
        self.assertIn("未在本机找到 1", data.summary())
        with redirect_stdout(io.StringIO()) as output:
            videos.show(self.workspace, self.entry)
        self.assertIn("本机无文件", output.getvalue())
        self.assertIn("library  123", output.getvalue())

    def test_file_changed_does_not_inherit_cloud_id(self):
        data = self.assets()
        data.link(self.remote, data.local["街口.mp4"])
        data.save()
        self.file.write_bytes(b"new video")
        changed = self.assets()
        self.assertEqual(len(changed.assets), 2)
        self.assertFalse(changed.local["街口.mp4"]["cloud"])

    def test_cloud_only_then_link_local(self):
        data = self.assets()
        data.link(self.remote)
        data.save()
        data = self.assets()
        data.link(self.remote, data.local["街口.mp4"])
        data.link(self.remote, data.local["街口.mp4"])
        self.assertEqual(len(data.assets), 1)
        self.assertEqual(len(data.assets[0]["cloud"]), 1)
        with self.assertRaises(ValueError):
            data.select("../街口.mp4")

    @patch("materials.hs")
    def test_quote_never_uploads_and_price_change_stops(self, hs):
        hs.return_value = self.estimate
        data = self.assets()
        data.send(self.file.name, None, None)
        with self.assertRaisesRegex(ValueError, "不一致"):
            data.send(self.file.name, None, 5)
        hs.return_value = {**self.estimate, "estimated_credits_partial": True}
        with self.assertRaisesRegex(ValueError, "不完整"):
            data.send(self.file.name, None, 6)
        self.assertTrue(all(call.args[-1] == "--estimate" for call in hs.call_args_list))

    @patch("materials.hs")
    def test_approved_single_upload_records_id_no_second_upload(self, hs):
        hs.side_effect = [self.estimate, {"added": [{"file_id": 435, "status": "analysing"}]}]
        self.assets().send(self.file.name, "77", 6)
        self.assertEqual(hs.call_count, 2)
        self.assertEqual(hs.call_args.args, ("material", "add", str(self.file), "--folder", "77"))
        self.assertIsNotNone(self.assets().find("library", "435"))
        with self.assertRaisesRegex(ValueError, "重复上传"):
            self.assets().send(self.file.name, "77", 6)
        self.assertEqual(hs.call_count, 2)

    @patch("huasheng.hs")
    def test_library_folders_and_edit_uploads_are_separate(self, hs):
        row = {"id": 123, "name": "片段", "url": "sensitive"}
        hs.side_effect = [
            {"total": 1, "folders": [{"id": 42, "name": "合集"}], "materials": []},
            {"total": 1, "materials": [row]},
            {"total": 1, "materials": [row]},
        ]
        items, folders = huasheng.catalog()
        self.assertEqual(folders["42"], "合集")
        self.assertEqual(items["library", "123"]["folder"], "42")
        self.assertIsNone(items["upload", "123"]["folder"])
        self.assertNotIn("sensitive", str(items))
