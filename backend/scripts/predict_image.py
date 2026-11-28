"""Send one leaf image to the running KrishiMitra AI prediction API."""

from __future__ import annotations

import argparse
import json
import mimetypes
import sys
import uuid
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

MAX_UPLOAD_BYTES = 10 * 1024 * 1024


def _arguments() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Submit one image to the KrishiMitra AI /predict endpoint."
    )
    parser.add_argument("image", type=Path, help="Path to a leaf image")
    parser.add_argument(
        "--api-url",
        default="http://127.0.0.1:8000",
        help="Base URL of the running KrishiMitra AI API",
    )
    parser.add_argument(
        "--actual-class",
        help="Known label from class_names.json, if this image is labeled",
    )
    parser.add_argument("--timeout", type=float, default=30.0)
    return parser.parse_args()


def _request_body(image_path: Path, image_bytes: bytes, content_type: str) -> tuple[str, bytes]:
    boundary = "----KrishiMitra-" + uuid.uuid4().hex
    filename = (
        image_path.name.encode("ascii", "replace")
        .decode("ascii")
        .replace('"', "'")
        .replace("\r", "")
        .replace("\n", "")
    )
    body = b"".join(
        (
            f"--{boundary}\r\n".encode("ascii"),
            (
                f'Content-Disposition: form-data; name="file"; filename="{filename}"\r\n'
            ).encode("ascii"),
            f"Content-Type: {content_type}\r\n\r\n".encode("ascii"),
            image_bytes,
            f"\r\n--{boundary}--\r\n".encode("ascii"),
        )
    )
    return boundary, body


def main() -> int:
    args = _arguments()
    image_path: Path = args.image
    if not image_path.is_file():
        print(f"Image file not found: {image_path}", file=sys.stderr)
        return 2

    content_type, _ = mimetypes.guess_type(image_path.name)
    if content_type is None or not content_type.startswith("image/"):
        print("Image filename must have a recognized image extension.", file=sys.stderr)
        return 2

    try:
        image_bytes = image_path.read_bytes()
    except OSError as exc:
        print(f"Unable to read image: {exc}", file=sys.stderr)
        return 2
    if not image_bytes:
        print("Image file is empty.", file=sys.stderr)
        return 2
    if len(image_bytes) > MAX_UPLOAD_BYTES:
        print("Image exceeds the API's 10 MiB upload limit.", file=sys.stderr)
        return 2

    boundary, body = _request_body(image_path, image_bytes, content_type)
    request = Request(
        args.api_url.rstrip("/") + "/predict",
        data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
        method="POST",
    )
    try:
        with urlopen(request, timeout=args.timeout) as response:
            result = json.loads(response.read().decode("utf-8"))
    except HTTPError as exc:
        details = exc.read().decode("utf-8", errors="replace")
        print(f"API returned HTTP {exc.code}: {details}", file=sys.stderr)
        return 1
    except URLError as exc:
        print(f"Unable to reach the API: {exc.reason}", file=sys.stderr)
        return 1
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        print(f"API returned an invalid JSON response: {exc}", file=sys.stderr)
        return 1

    if not isinstance(result, dict):
        print("API response must be a JSON object.", file=sys.stderr)
        return 1

    print(f"Image: {image_path.name}")
    print(f"Actual class: {args.actual_class or 'not supplied'}")
    print(f"Status: {result['status']}")
    predicted_disease = result["predicted_disease"]
    crop = result["crop"]
    if predicted_disease is None:
        print("Predicted class: uncertain")
    elif crop:
        print(f"Predicted class: {crop} - {predicted_disease}")
    else:
        print(f"Predicted class: {predicted_disease}")
    print(f"Confidence: {result['confidence']:.2f}%")
    print("Top 3:")
    for prediction in result["top_3_predictions"]:
        print(
            f"  {prediction['label']}: "
            f"{prediction['confidence']:.2f}%"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
