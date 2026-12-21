import importlib.util
import json
import unittest
from pathlib import Path
from hafta13_ornek import solution

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("h13", ROOT / "hafta13-kontrol.py")
H = importlib.util.module_from_spec(spec)
spec.loader.exec_module(H)


class GardenLesson(unittest.TestCase):
    def check(self, data=None, step=6):
        data = solution() if data is None else data
        return json.loads(H._h13_dispatch(json.dumps({**data, "action": "check", "step": step})))

    def test_all_seven_stages_pass(self):
        for step, count in enumerate([1, 2, 3, 8, 12, 16, 21]):
            with self.subTest(step=step):
                result = self.check(step=step)
                self.assertNotIn("error", result)
                self.assertEqual(len(result["checks"]), count)
                self.assertTrue(all(c["ok"] for c in result["checks"]), result)
                self.assertIsNotNone(result["preview"])

    def test_starter_does_not_pass(self):
        data = json.loads((ROOT / "hafta13-ders.json").read_text())
        result = self.check(data)
        self.assertFalse(all(c["ok"] for c in result["checks"]))

    def test_callback_called_early_is_detected(self):
        data = solution()
        data["labs"][1] = data["labs"][1].replace("command=sula", "command=sula()")
        result = self.check(data, 1)
        self.assertFalse(result["checks"][-1]["ok"])

    def test_completion_cannot_be_counted_repeatedly(self):
        data = solution()
        data["files"]["model.py"] = data["files"]["model.py"].replace("self.calisiyor and self.kalan_saniye > 0", "self.kalan_saniye >= 0").replace("if self.kalan_saniye == 0:", "if self.kalan_saniye <= 0:")
        result = self.check(data)
        self.assertTrue(any(not c["ok"] for c in result["checks"] if c["stage"] == "app0"))

    def test_accumulating_timers_is_detected(self):
        data = solution()
        data["files"]["controller.py"] = data["files"]["controller.py"].replace(" and self._zamanlayici is None", "")
        result = self.check(data)
        self.assertFalse(next(c for c in result["checks"] if c["label"].startswith("Tekrarlanan"))["ok"])

    def test_missing_callback_reset_stops_countdown(self):
        data = solution()
        source = data["files"]["controller.py"]
        pos = source.index("    def _tik(self):")
        before, after = source[:pos], source[pos:]
        data["files"]["controller.py"] = before + after.replace("\n        self._zamanlayici = None\n", "\n        pass\n", 1)
        result = self.check(data)
        self.assertFalse(next(c for c in result["checks"] if c["label"].startswith("after olayları"))["ok"])

    def test_preview_button_executes_python_not_js(self):
        data = solution()
        result = self.check(data, 1)
        root = H._preview[0]
        button = next(w for w in H._walk(root) if isinstance(w, H._Button))
        payload = {"action": "click", "id": button.id}
        result = json.loads(H._h13_dispatch(json.dumps(payload)))
        texts = [w.cget("text") for w in H._walk(root)]
        self.assertIn("Bir yaprak büyüdü!", texts)
        self.assertIn("preview", result)

    def test_preview_advances_and_pauses_real_model(self):
        self.check()
        root, model, view, controller = H._preview
        json.loads(H._h13_dispatch(json.dumps({"action": "click", "id": view.baslat_dugmesi.id})))
        H._h13_dispatch(json.dumps({"action": "advance", "ms": 60000}))
        self.assertEqual(model.kalan_saniye, 1440)
        H._h13_dispatch(json.dumps({"action": "click", "id": view.duraklat_dugmesi.id}))
        H._h13_dispatch(json.dumps({"action": "advance", "ms": 60000}))
        self.assertEqual(model.kalan_saniye, 1440)

    def test_uml_contains_actual_mvc_classes(self):
        result = self.check()
        self.assertEqual([c["stereo"] for c in result["uml"]["classes"]], ["Model", "View", "Controller"])
        self.assertEqual(len(result["uml"]["rels"]), 2)

    def test_namespace_is_clean_and_tk_is_restored(self):
        import sys
        old_tk = sys.modules.get("tkinter")
        self.check()
        self.assertIs(sys.modules.get("tkinter"), old_tk)
        result = json.loads(H._h13_dispatch(json.dumps({"action": "check", "step": 0, "labs": ["x=1"], "files": {}, "helper": ""})))
        self.assertFalse(result["checks"][0]["ok"])
        self.assertIsNone(result["preview"])


if __name__ == "__main__":
    unittest.main()
