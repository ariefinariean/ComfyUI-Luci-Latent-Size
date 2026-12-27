import importlib.util
from pathlib import Path
from types import SimpleNamespace as N
from unittest import TestCase, main, mock
import sys

spec = importlib.util.spec_from_file_location("luci_latent", Path(__file__).parents[1] / "latent_size.py")
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)



class LatentTests(TestCase):
    def test_shapes_and_exact_reconstructed_dimensions(self):
        for w, h in [(960, 1280), (1152, 1536), (3072, 4096)]:
            shape = m.layout(w, h, 2)
            self.assertEqual(shape, (2, 16, h//8, w//8))
            self.assertEqual((shape[3]*8, shape[2]*8), (w, h))

    def test_no_silent_rounding(self):
        with self.assertRaisesRegex(ValueError, "alignment"):
            m.configuration('{"width":961,"height":1280}')
        with self.assertRaisesRegex(ValueError, "divisible"):
            m.layout(961, 1280, 1)

    def test_bad_configuration(self):
        for raw in ['null', '[]', '{}x', '{"batch":true}', '{"width":960.0}', '{"alignment":24}', '{"batch":65}']:
            with self.subTest(raw=raw), self.assertRaises(ValueError):
                m.configuration(raw)

    def test_no_model_dependency_or_selector(self):
        inputs = m.LuciLatentSize.INPUT_TYPES()["required"]
        self.assertEqual(set(inputs), {"size_settings"})

    def test_resource_limit_before_allocation(self):
        with self.assertRaisesRegex(ValueError, "too large"):
            m.layout(8192, 8192, 64)

    def test_generate_allocates_requested_shape(self):
        zeros = mock.Mock(return_value=N(shape=(3, 16, 160, 120)))
        modules = {"torch": N(zeros=zeros, float32="float32"), "comfy": N(), "comfy.model_management": N(intermediate_device=lambda: "cpu")}
        modules["comfy"].model_management = modules["comfy.model_management"]
        with mock.patch.dict(sys.modules, modules):
            result = m.LuciLatentSize().generate('{"width":960,"height":1280,"batch":3}')
        self.assertEqual(result[:3], (960, 1280, 3))
        zeros.assert_called_once_with((3, 16, 160, 120), device="cpu", dtype="float32")


if __name__ == "__main__":
    main()
