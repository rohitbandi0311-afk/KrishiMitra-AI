import unittest

from fastapi.testclient import TestClient

from backend.app import main


class VoiceAskApiTests(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(main.app)

    def tearDown(self) -> None:
        self.client.close()

    def test_voice_question_returns_source_backed_advisory(self) -> None:
        response = self.client.post(
            "/voice/ask",
            json={"question": "What are the symptoms of late blight?", "language": "en"},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["status"], "answered")
        self.assertEqual(payload["matched_label"], "Tomato___Late_blight")
        self.assertEqual(payload["advisory"]["disease"], "Late blight")
        self.assertTrue(payload["advisory"]["sources"])

    def test_voice_question_matches_localized_disease_alias(self) -> None:
        response = self.client.post(
            "/voice/ask",
            json={"question": "ఎర్లీ బ్లైట్ లక్షణాలు ఏమిటి?", "language": "te"},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["status"], "answered")
        self.assertEqual(payload["matched_label"], "Tomato___Early_blight")
        self.assertEqual(payload["advisory"]["language"], "te")

    def test_voice_question_matches_hindi_disease_alias(self) -> None:
        response = self.client.post(
            "/voice/ask",
            json={"question": "लेट ब्लाइट के लक्षण क्या हैं?", "language": "hi"},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["status"], "answered")
        self.assertEqual(payload["matched_label"], "Tomato___Late_blight")
        self.assertEqual(payload["advisory"]["language"], "hi")

    def test_voice_question_requests_clarification_for_ambiguous_term(self) -> None:
        response = self.client.post(
            "/voice/ask",
            json={"question": "Tell me about blight", "language": "en"},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["status"], "clarify")
        self.assertIsNone(payload["matched_label"])
        self.assertIsNone(payload["advisory"])
        self.assertGreaterEqual(len(payload["suggestions"]), 2)

    def test_voice_question_keeps_limited_grape_guidance_limited(self) -> None:
        response = self.client.post(
            "/voice/ask",
            json={"question": "What is grape black rot?", "language": "en"},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["status"], "answered")
        self.assertEqual(payload["advisory"]["status"], "limited")
        self.assertEqual(payload["advisory"]["symptoms"], [])
        self.assertEqual(payload["advisory"]["possible_causes"], [])

    def test_unsupported_question_does_not_invent_an_answer(self) -> None:
        response = self.client.post(
            "/voice/ask",
            json={"question": "How do I build a farm shed?", "language": "hi"},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["status"], "not_supported")
        self.assertEqual(payload["language"], "hi")
        self.assertIsNone(payload["advisory"])
        self.assertTrue(payload["suggestions"])

    def test_voice_question_rejects_oversized_input(self) -> None:
        response = self.client.post(
            "/voice/ask",
            json={"question": "a" * 501, "language": "en"},
        )

        self.assertEqual(response.status_code, 422)


if __name__ == "__main__":
    unittest.main()
