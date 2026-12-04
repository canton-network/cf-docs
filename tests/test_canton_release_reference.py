from __future__ import annotations

from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest import mock


REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO_ROOT / "scripts"))

import canton_release_reference as release_reference  # noqa: E402


ASSET = release_reference.ReleaseAsset(
    tag="v1.2.3",
    version="1.2.3",
    name="canton-open-source-1.2.3.tar.gz",
    url="https://example.com/canton-open-source-1.2.3.tar.gz",
    size=1,
    digest="sha256:" + "a" * 64,
)


class RunReferenceScriptTests(unittest.TestCase):
    def run_script(self, root: Path, **kwargs: object) -> tuple[object, mock.MagicMock]:
        completed = subprocess.CompletedProcess(
            args=[], returncode=0, stdout='{"ok": true}\n'
        )
        with (
            mock.patch.object(
                release_reference.subprocess, "run", return_value=completed
            ) as run,
            mock.patch.dict(release_reference.os.environ, {"CI": "true"}),
        ):
            payload = release_reference.run_reference_script(
                distribution_root=root / "dist",
                script_path=root / "reference.canton",
                cache_dir=root / "cache",
                cache_namespace="example",
                asset=ASSET,
                force_refresh=False,
                **kwargs,  # type: ignore[arg-type]
            )
        return payload, run

    def test_environment_overrides_reach_canton_without_ci(self) -> None:
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "reference.canton").write_text("println(1)\n", encoding="utf-8")

            payload, run = self.run_script(
                root, environment_overrides={"GENERATE_METRICS_FOR_DOCS": ""}
            )

        self.assertEqual(payload, {"ok": True})
        environment = run.call_args.kwargs["env"]
        self.assertEqual(environment["GENERATE_METRICS_FOR_DOCS"], "")
        self.assertNotIn("CI", environment)

    def test_environment_overrides_get_their_own_cache_entry(self) -> None:
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "reference.canton").write_text("println(1)\n", encoding="utf-8")

            self.run_script(root)
            _, cached_run = self.run_script(root)
            _, overridden_run = self.run_script(
                root, environment_overrides={"GENERATE_METRICS_FOR_DOCS": ""}
            )

        cached_run.assert_not_called()
        overridden_run.assert_called_once()


class ResolveReleaseAssetTests(unittest.TestCase):
    def test_latest_skips_release_candidate_not_flagged_as_prerelease(self) -> None:
        requested: list[str] = []

        def fake_api(path: str):
            requested.append(path)
            if "/releases/tags/" in path:
                self.assertTrue(path.endswith("/v3.7.5"), path)
                return {
                    "tag_name": "v3.7.5",
                    "assets": [
                        {
                            "name": "canton-open-source-3.7.5.tar.gz",
                            "browser_download_url": "https://example.test/c.tar.gz",
                            "size": 10,
                            "digest": "sha256:" + "a" * 64,
                        }
                    ],
                }
            if path.endswith("page=1"):
                return [
                    {"tag_name": "v3.8.0-rc2", "prerelease": False, "draft": False},
                    {"tag_name": "v3.7.5", "prerelease": False, "draft": False},
                    {"tag_name": "v3.6.4", "prerelease": False, "draft": False},
                ]
            return []

        with mock.patch.object(release_reference, "github_api_json", fake_api):
            asset = release_reference.resolve_release_asset()

        self.assertEqual((asset.tag, asset.version), ("v3.7.5", "3.7.5"))
        self.assertFalse(any("/latest" in path or "rc2" in path for path in requested))

    def test_explicit_prerelease_tag_is_still_rejected(self) -> None:
        payload = {"tag_name": "v3.8.0-rc2", "assets": []}
        with mock.patch.object(release_reference, "github_api_json", lambda _path: payload):
            with self.assertRaisesRegex(ValueError, "stable Canton release tag"):
                release_reference.resolve_release_asset(tag="v3.8.0-rc2")


if __name__ == "__main__":
    unittest.main()
