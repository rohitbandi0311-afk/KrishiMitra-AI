"""Deterministic matching of farmer questions to curated advisory entries."""

import re
import unicodedata
from typing import Literal

from pydantic import BaseModel, Field

from .knowledge import ADVISORIES
from .service import AdvisoryResponse, Language, get_advisory_for_label

VoiceAskStatus = Literal["answered", "clarify", "not_supported"]


class VoiceAskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=500)
    language: Language = "en"


class VoiceAskResponse(BaseModel):
    status: VoiceAskStatus
    language: Language
    message: str
    matched_label: str | None
    suggestions: list[str]
    advisory: AdvisoryResponse | None


MESSAGES = {
    "answered": {
        "en": "Here is curated information for the disease you named. It is not a diagnosis.",
        "te": "మీరు పేర్కొన్న వ్యాధికి సంబంధించిన కూర్చిన సమాచారం ఇది. ఇది వ్యాధి నిర్ధారణ కాదు.",
        "hi": "आपके बताए रोग के लिए संकलित जानकारी यह है। यह निदान नहीं है।",
    },
    "clarify": {
        "en": "Please choose one of the supported disease names below.",
        "te": "క్రింద ఉన్న మద్దతు గల వ్యాధి పేర్లలో ఒకదాన్ని ఎంచుకోండి.",
        "hi": "कृपया नीचे दिए गए उपलब्ध रोगों में से एक चुनें।",
    },
    "not_supported": {
        "en": "I can answer only about these supported disease topics. For other questions, ask a local agricultural extension worker or KVK.",
        "te": "ఈ మద్దతు గల వ్యాధుల గురించి మాత్రమే సమాధానం ఇవ్వగలను. ఇతర ప్రశ్నల కోసం స్థానిక వ్యవసాయ విస్తరణ అధికారి లేదా KVKను సంప్రదించండి.",
        "hi": "मैं केवल इन उपलब्ध रोग-विषयों पर उत्तर दे सकता हूँ। अन्य प्रश्नों के लिए स्थानीय कृषि विस्तार अधिकारी या KVK से संपर्क करें।",
    },
}

_LOW_INFORMATION_TERMS = {
    "early",
    "late",
    "common",
    "northern",
    "corn",
    "tomato",
    "grape",
    "maize",
    "bacterial",
    "black",
}


def _normalize(value: str) -> str:
    normalized = unicodedata.normalize("NFKC", value).casefold().replace("_", " ")
    return " ".join(re.sub(r"[^\w]+", " ", normalized, flags=re.UNICODE).split())


def _contains_phrase(question: str, phrase: str) -> bool:
    return bool(phrase) and f" {phrase} " in f" {question} "


def _disease_aliases(label: str) -> set[str]:
    entry = ADVISORIES[label]
    aliases = {
        _normalize(value)
        for value in entry["disease"].values()
        if value and entry["status"] != "general"
    }
    if "___" in label:
        aliases.add(_normalize(label.split("___", 1)[1]))
    return {alias for alias in aliases if alias}


def _crop_matches(question: str) -> set[str]:
    matches: set[str] = set()
    for label, entry in ADVISORIES.items():
        if entry["status"] == "general":
            continue
        if any(
            _contains_phrase(question, _normalize(crop))
            for crop in entry["crop"].values()
        ):
            matches.add(label)
    return matches


def _partial_disease_matches(question: str) -> set[str]:
    matches: set[str] = set()
    for label in ADVISORIES:
        if ADVISORIES[label]["status"] == "general":
            continue
        for alias in _disease_aliases(label):
            terms = {
                term
                for term in alias.split()
                if term not in _LOW_INFORMATION_TERMS and len(term) > 2
            }
            if terms.intersection(question.split()):
                matches.add(label)
                break
    return matches


def _suggestions(labels: set[str], language: Language) -> list[str]:
    return sorted(
        {
            ADVISORIES[label]["disease"][language]
            for label in labels
        }
    )


def answer_voice_question(request: VoiceAskRequest) -> VoiceAskResponse:
    language = request.language
    question = _normalize(request.question)
    supported_labels = {
        label
        for label, entry in ADVISORIES.items()
        if entry["status"] != "general"
    }
    exact_matches = {
        label
        for label in supported_labels
        if any(
            _contains_phrase(question, alias)
            for alias in _disease_aliases(label)
        )
    }
    candidate_labels = exact_matches
    if not candidate_labels:
        candidate_labels = _partial_disease_matches(question)
    if not candidate_labels:
        candidate_labels = _crop_matches(question)

    if len(candidate_labels) == 1 and len(exact_matches) == 1:
        matched_label = next(iter(candidate_labels))
        return VoiceAskResponse(
            status="answered",
            language=language,
            message=MESSAGES["answered"][language],
            matched_label=matched_label,
            suggestions=[],
            advisory=get_advisory_for_label(matched_label, language),
        )

    if candidate_labels:
        return VoiceAskResponse(
            status="clarify",
            language=language,
            message=MESSAGES["clarify"][language],
            matched_label=None,
            suggestions=_suggestions(candidate_labels, language),
            advisory=None,
        )

    return VoiceAskResponse(
        status="not_supported",
        language=language,
        message=MESSAGES["not_supported"][language],
        matched_label=None,
        suggestions=_suggestions(supported_labels, language),
        advisory=None,
    )
