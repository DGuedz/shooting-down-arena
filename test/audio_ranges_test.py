"""Regressão do carregamento parcial usado pelo player HTML."""
import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location(
    "arena_server", Path(__file__).resolve().parents[1] / "tools/serve.py"
)
server = importlib.util.module_from_spec(spec)
spec.loader.exec_module(server)


class AudioRangeTests(unittest.TestCase):
    def test_valid_ranges(self):
        for header, expected in [
            ("bytes=0-99", (0, 99)),
            ("bytes=100-", (100, 999)),
            ("bytes=-99", (901, 999)),
            ("bytes=999-2000", (999, 999)),
            ("bytes=-2000", (0, 999)),
        ]:
            with self.subTest(header=header):
                self.assertEqual(server.byte_range(header, 1000), expected)

    def test_invalid_ranges(self):
        for header in ["bytes=-", "bytes=-0", "bytes=1000-", "bytes=20-10",
                       "bytes=0-1,4-5", "items=0-99"]:
            with self.subTest(header=header):
                with self.assertRaises(ValueError):
                    server.byte_range(header, 1000)
        with self.assertRaises(ValueError):
            server.byte_range("bytes=0-", 0)


if __name__ == "__main__":
    unittest.main()
