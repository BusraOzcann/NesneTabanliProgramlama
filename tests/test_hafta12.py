import importlib.util
import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("kontrol", ROOT / "hafta12-kontrol.py")
kontrol = importlib.util.module_from_spec(spec)
spec.loader.exec_module(kontrol)
SOLUTION = (ROOT / "tests/hafta12_ornek.py").read_text()


class LessonChecks(unittest.TestCase):
    def run_code(self, source=SOLUTION, level=5, custom=None):
        return json.loads(kontrol._h12_evaluate(source, level, custom))

    def test_reference_passes_all_six_levels(self):
        for level, count in enumerate([3, 6, 9, 11, 14, 18]):
            with self.subTest(level=level):
                r = self.run_code(level=level)
                self.assertEqual(len(r["checks"]), count)
                self.assertTrue(all(c["ok"] for c in r["checks"]), r)
                self.assertFalse(r["sceneError"])

    def test_same_list_on_multiple_instances_is_detected(self):
        source = SOLUTION.replace("class Asansor:", "class Asansor:\n    shared = []").replace("self.cagrilar = []", "self.cagrilar = Asansor.shared")
        r = self.run_code(source, 0)
        self.assertFalse(r["checks"][2]["ok"])

    def test_bad_floor_does_not_change_state(self):
        source = SOLUTION.replace("        self.kat = hedef\n", "        self.kat = hedef + 1\n", 1)
        self.assertTrue(any(not c["ok"] for c in self.run_code(source, 1)["checks"] if c["stage"] == 1))

    def test_capacity_boundary_is_checked(self):
        source = SOLUTION.replace("self.yolcu + adet > self.kapasite", "self.yolcu + adet >= self.kapasite")
        r = self.run_code(source, 2)
        self.assertFalse(next(c for c in r["checks"] if c["label"].startswith("Yolcu alma"))["ok"])

    def test_queue_pop_before_success_is_detected(self):
        source = SOLUTION.replace("hedef = self.cagrilar[0]\n        self.kat_degistir(hedef)\n        self.cagrilar.pop(0)", "hedef = self.cagrilar.pop(0)\n        self.kat_degistir(hedef)")
        r = self.run_code(source, 4)
        self.assertFalse(next(c for c in r["checks"] if c["label"].startswith("Hareket başarısız"))["ok"])

    def test_farthest_dispatch_is_detected(self):
        source = SOLUTION.replace("secilen = min(", "secilen = max(")
        r = self.run_code(source)
        self.assertFalse(next(c for c in r["checks"] if c["label"].startswith("Bina en yakın"))["ok"])

    def test_syntax_and_missing_class_give_feedback(self):
        self.assertIn("SyntaxError", self.run_code("class:")["error"])
        self.assertIn("Asansor", self.run_code("x = 1")["error"])

    def test_scene_uses_student_objects(self):
        r = self.run_code(level=4, custom=[5, 0, 2])
        self.assertEqual([e["lifts"][0]["kat"] for e in r["events"][-3:]], [5, 0, 2])
        self.assertEqual(r["checks"], [])

    def test_two_elevator_scene_has_real_dispatch(self):
        r = self.run_code(custom=[4, 1])
        self.assertEqual([x["kat"] for x in r["events"][-1]["lifts"]], [1, 4])
        self.assertFalse(r["sceneError"])

    def test_clean_namespace_for_every_run(self):
        self.run_code()
        r = self.run_code("class Asansor:\n    pass", 0)
        self.assertFalse(any(c["ok"] for c in r["checks"]))

    def test_pdf_diagram_is_extracted_from_student_code(self):
        source = SOLUTION.replace("self.ad = ad", "self.ad = ad\n        self.uretim_yili = 2026")
        model = self.run_code(source)["uml"]
        self.assertEqual([c["name"] for c in model["classes"]], ["Asansor", "Bina"])
        self.assertIn({"text": "+ uretim_yili"}, model["classes"][0]["attrs"])
        self.assertIn({"text": "+ cagri_yonlendir(hedef)"}, model["classes"][1]["meths"])
        self.assertEqual(model["rels"][0]["type"], "agg")


if __name__ == "__main__":
    unittest.main()
