"""Request validation and response assembly for the Crop Doctor advisory."""

from typing import Literal

from pydantic import BaseModel, Field

from ..inference import CONFIDENCE_THRESHOLD
from .knowledge import ADVISORIES, GENERAL_NEXT_STEPS, SOURCE_CATALOG

Language = Literal["en", "te", "hi"]
AdvisoryStatus = Literal["verified", "general", "limited", "uncertain", "unknown"]
EvidenceLevel = Literal["verified_agricultural_guidance", "general_information"]


class AdvisoryRequest(BaseModel):
    label: str = Field(min_length=1, max_length=160)
    confidence: float = Field(ge=0, le=100)
    language: Language = "en"


class AdvisoryItem(BaseModel):
    text: str
    evidence_level: EvidenceLevel
    source_ids: list[str]


class AdvisorySource(BaseModel):
    source_id: str
    title: str
    organization: str
    url: str


class AdvisoryResponse(BaseModel):
    label: str | None
    crop: str | None
    disease: str | None
    language: Language
    status: AdvisoryStatus
    summary: str
    disclaimer: str
    symptoms: list[AdvisoryItem]
    possible_causes: list[AdvisoryItem]
    preventive_measures: list[AdvisoryItem]
    safe_next_steps: list[AdvisoryItem]
    sources: list[AdvisorySource]


DISCLAIMER = {
    "en": "This is informational guidance, not a confirmed diagnosis. Source recommendations may need adaptation to local conditions.",
    "te": "ఇది సమాచార మార్గదర్శకం మాత్రమే; నిర్ధారిత వ్యాధి నిర్ధారణ కాదు. మూలాల్లోని సూచనలను స్థానిక పరిస్థితులకు అనుగుణంగా మార్చాల్సి రావచ్చు.",
    "hi": "यह केवल जानकारी के लिए मार्गदर्शन है, पक्का निदान नहीं। स्रोतों की सलाह को स्थानीय परिस्थितियों के अनुसार ढालना पड़ सकता है।",
}

UNCERTAIN_SUMMARY = {
    "en": "The prediction is below the 70% confidence threshold. No disease-specific advisory is provided.",
    "te": "అంచనా నమ్మక స్థాయి 70% పరిమితి కంటే తక్కువగా ఉంది. వ్యాధి-నిర్దిష్ట సలహా ఇవ్వబడదు.",
    "hi": "अनुमान का भरोसा 70% की सीमा से कम है। रोग-विशिष्ट सलाह नहीं दी जा रही है।",
}

UNKNOWN_SUMMARY = {
    "en": "No advisory is available for this label. Ask a local agricultural extension worker or KVK to assess the plant.",
    "te": "ఈ లేబుల్‌కు సలహా అందుబాటులో లేదు. మొక్కను పరిశీలించడానికి స్థానిక వ్యవసాయ విస్తరణ అధికారి లేదా KVKను సంప్రదించండి.",
    "hi": "इस श्रेणी के लिए सलाह उपलब्ध नहीं है। पौधे की जाँच के लिए स्थानीय कृषि विस्तार अधिकारी या KVK से संपर्क करें।",
}


def _localized_items(items: list[dict], language: Language) -> list[AdvisoryItem]:
    return [
        AdvisoryItem(
            text=item["text"][language],
            evidence_level=item["evidence_level"],
            source_ids=item["source_ids"],
        )
        for item in items
    ]


def _sources_for(items: list[AdvisoryItem]) -> list[AdvisorySource]:
    source_ids = sorted(
        {source_id for item in items for source_id in item.source_ids}
    )
    return [
        AdvisorySource(source_id=source_id, **SOURCE_CATALOG[source_id])
        for source_id in source_ids
    ]


def get_advisory_for_label(label: str, language: Language) -> AdvisoryResponse:
    knowledge = ADVISORIES.get(label)
    if knowledge is None:
        return AdvisoryResponse(
            label=label,
            crop=None,
            disease=None,
            language=language,
            status="unknown",
            summary=UNKNOWN_SUMMARY[language],
            disclaimer=DISCLAIMER[language],
            symptoms=[],
            possible_causes=[],
            preventive_measures=[],
            safe_next_steps=_localized_items(GENERAL_NEXT_STEPS, language),
            sources=[],
        )

    symptoms = _localized_items(knowledge["symptoms"], language)
    possible_causes = _localized_items(knowledge["possible_causes"], language)
    preventive_measures = _localized_items(
        knowledge["preventive_measures"], language
    )
    safe_next_steps = _localized_items(knowledge["safe_next_steps"], language)
    all_items = symptoms + possible_causes + preventive_measures + safe_next_steps

    return AdvisoryResponse(
        label=label,
        crop=knowledge["crop"][language],
        disease=knowledge["disease"][language],
        language=language,
        status=knowledge["status"],
        summary=knowledge["summary"][language],
        disclaimer=DISCLAIMER[language],
        symptoms=symptoms,
        possible_causes=possible_causes,
        preventive_measures=preventive_measures,
        safe_next_steps=safe_next_steps,
        sources=_sources_for(all_items),
    )


def get_advisory(request: AdvisoryRequest) -> AdvisoryResponse:
    language = request.language
    if request.confidence < CONFIDENCE_THRESHOLD * 100:
        return AdvisoryResponse(
            label=None,
            crop=None,
            disease=None,
            language=language,
            status="uncertain",
            summary=UNCERTAIN_SUMMARY[language],
            disclaimer=DISCLAIMER[language],
            symptoms=[],
            possible_causes=[],
            preventive_measures=[],
            safe_next_steps=_localized_items(GENERAL_NEXT_STEPS, language),
            sources=[],
        )
    return get_advisory_for_label(request.label, language)
