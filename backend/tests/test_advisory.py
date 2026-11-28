import json
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

from backend.app import main
from backend.app.crop_advisory.knowledge import ADVISORIES


class CropAdvisoryTests(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(main.app)

    def tearDown(self) -> None:
        self.client.close()

    def test_advisory_mapping_matches_every_model_label(self) -> None:
        labels_path = (
            Path(__file__).parents[1] / "app" / "models" / "class_names.json"
        )
        labels = json.loads(labels_path.read_text(encoding="utf-8"))

        self.assertEqual(set(ADVISORIES), set(labels))

    def test_verified_advisory_includes_cited_guidance(self) -> None:
        response = self.client.post(
            "/advisory",
            json={
                "label": "Tomato___Late_blight",
                "confidence": 91.25,
                "language": "en",
            },
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["status"], "verified")
        self.assertEqual(payload["disease"], "Late blight")
        self.assertTrue(payload["symptoms"])
        self.assertTrue(payload["possible_causes"])
        self.assertTrue(payload["preventive_measures"])
        self.assertTrue(payload["sources"])
        self.assertTrue(
            all(
                item["evidence_level"] == "verified_agricultural_guidance"
                for item in payload["symptoms"]
                + payload["possible_causes"]
                + payload["preventive_measures"]
            )
        )
        self.assertTrue(
            all(source["url"].startswith("https://") for source in payload["sources"])
        )

    def test_language_is_applied_to_advisory_content_at_threshold(self) -> None:
        for language, crop, symptom_word in (
            ("en", "Tomato", "spots"),
            ("te", "టమాటా", "మచ్చలు"),
            ("hi", "टमाटर", "धब्बे"),
        ):
            with self.subTest(language=language):
                response = self.client.post(
                    "/advisory",
                    json={
                        "label": "Tomato___Early_blight",
                        "confidence": 70,
                        "language": language,
                    },
                )

                self.assertEqual(response.status_code, 200)
                payload = response.json()
                self.assertEqual(payload["status"], "verified")
                self.assertEqual(payload["language"], language)
                self.assertEqual(payload["crop"], crop)
                self.assertIn(symptom_word, payload["symptoms"][0]["text"])

    def test_low_confidence_returns_no_disease_specific_advice(self) -> None:
        response = self.client.post(
            "/advisory",
            json={
                "label": "Tomato___Late_blight",
                "confidence": 69.99,
                "language": "hi",
            },
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["status"], "uncertain")
        self.assertIsNone(payload["label"])
        self.assertIsNone(payload["disease"])
        self.assertEqual(payload["symptoms"], [])
        self.assertEqual(payload["possible_causes"], [])
        self.assertEqual(payload["preventive_measures"], [])
        self.assertEqual(payload["sources"], [])
        self.assertIn("70%", payload["summary"])
        self.assertTrue(
            all(
                item["evidence_level"] == "general_information"
                for item in payload["safe_next_steps"]
            )
        )

    def test_unverified_grape_labels_are_limited_without_disease_facts(self) -> None:
        for label in ("Grape___Black_rot", "Grape___Esca_(Black_Measles)"):
            with self.subTest(label=label):
                response = self.client.post(
                    "/advisory",
                    json={"label": label, "confidence": 85, "language": "en"},
                )

                payload = response.json()
                self.assertEqual(response.status_code, 200)
                self.assertEqual(payload["status"], "limited")
                self.assertEqual(payload["symptoms"], [])
                self.assertEqual(payload["possible_causes"], [])
                self.assertEqual(payload["preventive_measures"], [])
                self.assertEqual(payload["sources"], [])
                self.assertTrue(
                    all(
                        item["evidence_level"] == "general_information"
                        for item in payload["safe_next_steps"]
                    )
                )

    def test_unknown_label_is_handled_without_invented_advice(self) -> None:
        response = self.client.post(
            "/advisory",
            json={"label": "Unknown___Disease", "confidence": 90, "language": "en"},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["status"], "unknown")
        self.assertEqual(payload["symptoms"], [])
        self.assertEqual(payload["possible_causes"], [])
        self.assertEqual(payload["preventive_measures"], [])
        self.assertEqual(payload["sources"], [])

    def test_invalid_language_and_confidence_are_rejected(self) -> None:
        invalid_language = self.client.post(
            "/advisory",
            json={"label": "Tomato___healthy", "confidence": 90, "language": "fr"},
        )
        invalid_confidence = self.client.post(
            "/advisory",
            json={"label": "Tomato___healthy", "confidence": 101, "language": "en"},
        )

        self.assertEqual(invalid_language.status_code, 422)
        self.assertEqual(invalid_confidence.status_code, 422)


if __name__ == "__main__":
    unittest.main()
