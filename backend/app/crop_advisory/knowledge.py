"""Source-backed, localized crop advisory content."""

from typing import Any


def _text(en: str, te: str, hi: str) -> dict[str, str]:
    return {"en": en, "te": te, "hi": hi}


def _item(
    en: str,
    te: str,
    hi: str,
    source_ids: tuple[str, ...] = (),
    evidence_level: str = "verified_agricultural_guidance",
) -> dict[str, Any]:
    return {
        "text": _text(en, te, hi),
        "source_ids": list(source_ids),
        "evidence_level": evidence_level,
    }


GENERAL_NEXT_STEPS = [
    _item(
        "Check several leaves and plants, and ask a local agricultural extension worker or KVK to confirm the issue before taking action.",
        "కొన్ని ఆకులు, మొక్కలను పరిశీలించి, చర్య తీసుకునే ముందు స్థానిక వ్యవసాయ విస్తరణ అధికారి లేదా KVK వద్ద నిర్ధారించుకోండి.",
        "कई पत्तियों और पौधों को देखें और कोई कदम उठाने से पहले स्थानीय कृषि विस्तार अधिकारी या KVK से पुष्टि करें।",
        evidence_level="general_information",
    ),
    _item(
        "Do not choose a pesticide or dosage from this model result. Follow locally approved advice and the product label only after the problem is confirmed.",
        "ఈ మోడల్ ఫలితాన్ని ఆధారంగా చేసుకొని పురుగుమందు లేదా మోతాదును ఎంచుకోకండి. సమస్య నిర్ధారణైన తర్వాత మాత్రమే స్థానికంగా ఆమోదించిన సలహా, ఉత్పత్తి లేబుల్‌ను అనుసరించండి.",
        "इस मॉडल के नतीजे के आधार पर कीटनाशक या उसकी मात्रा न चुनें। समस्या की पुष्टि के बाद ही स्थानीय रूप से स्वीकृत सलाह और उत्पाद के लेबल का पालन करें।",
        evidence_level="general_information",
    ),
]


SOURCE_CATALOG: dict[str, dict[str, str]] = {
    "ncstate_early_blight": {
        "title": "Early Blight of Tomato",
        "organization": "NC State Extension",
        "url": "https://content.ces.ncsu.edu/early-blight-of-tomato",
    },
    "ncstate_late_blight": {
        "title": "Tomato Late Blight",
        "organization": "NC State Extension",
        "url": "https://content.ces.ncsu.edu/tomato-late-blight",
    },
    "ncstate_bacterial_spot": {
        "title": "Bacterial Spot of Pepper and Tomato",
        "organization": "NC State Extension",
        "url": "https://content.ces.ncsu.edu/bacterial-spot-of-pepper-and-tomato",
    },
    "cpn_common_rust": {
        "title": "Common Rust of Corn",
        "organization": "Crop Protection Network, a university extension collaboration",
        "url": "https://cropprotectionnetwork.org/encyclopedia/common-rust-of-corn",
    },
    "cpn_northern_leaf_blight": {
        "title": "Northern Corn Leaf Blight of Corn",
        "organization": "Crop Protection Network, a university extension collaboration",
        "url": "https://cropprotectionnetwork.org/encyclopedia/northern-corn-leaf-blight-of-corn",
    },
}


ADVISORIES: dict[str, dict[str, Any]] = {
    "Tomato___healthy": {
        "crop": _text("Tomato", "టమాటా", "टमाटर"),
        "disease": _text("Healthy class", "ఆరోగ్యంగా ఉన్న తరగతి", "स्वस्थ श्रेणी"),
        "status": "general",
        "summary": _text(
            "The model matched its supported healthy-tomato class. This image result is not a full crop assessment and does not rule out other problems.",
            "మోడల్ తనలోని ఆరోగ్యమైన టమాటా తరగతితో చిత్రాన్ని సరిపోల్చింది. ఈ ఫలితం పూర్తి పంట పరీక్ష కాదు; ఇతర సమస్యలను ఇది తోసిపుచ్చదు.",
            "मॉडल ने तस्वीर को अपनी उपलब्ध स्वस्थ-टमाटर श्रेणी से मिलाया है। यह पूरी फसल की जाँच नहीं है और दूसरी समस्याओं को नकारता नहीं है।",
        ),
        "symptoms": [],
        "possible_causes": [],
        "preventive_measures": [],
        "safe_next_steps": GENERAL_NEXT_STEPS,
    },
    "Tomato___Early_blight": {
        "crop": _text("Tomato", "టమాటా", "टमाटर"),
        "disease": _text("Early blight", "ఎర్లీ బ్లైట్", "अर्ली ब्लाइट"),
        "status": "verified",
        "summary": _text(
            "The following information is based on the cited extension guidance; a photo classifier cannot confirm the disease.",
            "క్రింది సమాచారం సూచించిన వ్యవసాయ విస్తరణ మార్గదర్శకంపై ఆధారపడింది; ఫోటో వర్గీకరణ మోడల్ వ్యాధిని నిర్ధారించలేదు.",
            "नीचे दी गई जानकारी उद्धृत कृषि विस्तार मार्गदर्शन पर आधारित है; तस्वीर से रोग की पुष्टि नहीं होती।",
        ),
        "symptoms": [
            _item(
                "Small dark brown to black spots with concentric rings often begin on lower leaves. Nearby tissue may yellow; leaves can later dry and drop.",
                "కింది ఆకులపై వలయాల్లాంటి గీతలతో చిన్న ముదురు గోధుమ లేదా నల్ల మచ్చలు మొదలవుతాయి. చుట్టుపక్కల భాగం పసుపు రంగులోకి మారి, తరువాత ఆకులు ఎండిపోవచ్చు లేదా రాలవచ్చు.",
                "निचली पत्तियों पर अक्सर गहरे भूरे या काले, गोल छल्लों वाले छोटे धब्बे शुरू होते हैं। आसपास का भाग पीला पड़ सकता है और बाद में पत्तियाँ सूखकर गिर सकती हैं।",
                ("ncstate_early_blight",),
            )
        ],
        "possible_causes": [
            _item(
                "Early blight is primarily caused by the fungus Alternaria linariae. The pathogen can survive between seasons in crop debris and volunteer tomato plants.",
                "ఎర్లీ బ్లైట్‌కు ప్రధానంగా Alternaria linariae అనే శిలీంధ్రం కారణం. పంట అవశేషాలు, స్వచ్ఛందంగా పెరిగిన టమాటా మొక్కల్లో ఇది తదుపరి సీజన్ వరకు ఉండవచ్చు.",
                "अर्ली ब्लाइट मुख्यतः Alternaria linariae नामक कवक से होता है। यह रोगजनक फसल-अवशेषों और अपने-आप उगे टमाटर के पौधों में अगले मौसम तक रह सकता है।",
                ("ncstate_early_blight",),
            )
        ],
        "preventive_measures": [
            _item(
                "Remove volunteer tomato plants and crop debris, maintain plant vigor, and rotate away from tomato for 2–3 years where locally practical.",
                "స్వచ్ఛందంగా పెరిగిన టమాటా మొక్కలు, పంట అవశేషాలను తొలగించండి; మొక్కల ఎదుగుదలను బలంగా ఉంచండి; స్థానిక పరిస్థితులకు అనుకూలమైతే 2–3 సంవత్సరాలు టమాటా కాని పంటలతో మార్పిడి చేయండి.",
                "अपने-आप उगे टमाटर के पौधों और फसल-अवशेषों को हटाएँ, पौधों की अच्छी बढ़वार बनाए रखें और स्थानीय रूप से संभव हो तो 2–3 वर्ष तक टमाटर के बजाय दूसरी फसल लें।",
                ("ncstate_early_blight",),
            )
        ],
        "safe_next_steps": GENERAL_NEXT_STEPS,
    },
    "Tomato___Late_blight": {
        "crop": _text("Tomato", "టమాటా", "टमाटर"),
        "disease": _text("Late blight", "లేట్ బ్లైట్", "लेट ब्लाइट"),
        "status": "verified",
        "summary": _text(
            "The following information is based on the cited extension guidance; a photo classifier cannot confirm the disease.",
            "క్రింది సమాచారం సూచించిన వ్యవసాయ విస్తరణ మార్గదర్శకంపై ఆధారపడింది; ఫోటో వర్గీకరణ మోడల్ వ్యాధిని నిర్ధారించలేదు.",
            "नीचे दी गई जानकारी उद्धृत कृषि विस्तार मार्गदर्शन पर आधारित है; तस्वीर से रोग की पुष्टि नहीं होती।",
        ),
        "symptoms": [
            _item(
                "Irregular water-soaked leaf patches may have a pale halo. In humid conditions, white cottony growth may appear underneath; leaves can brown and die. Fruit may develop firm, greasy-looking brown patches.",
                "ఆకులపై క్రమం లేని నీటితో తడిసినట్లున్న మచ్చలకు లేత వలయం ఉండవచ్చు. తేమ ఎక్కువగా ఉన్నప్పుడు ఆకుల కింద తెల్లటి పత్తిలాంటి పెరుగుదల కనిపించవచ్చు; ఆకులు గోధుమరంగులోకి మారి చనిపోవచ్చు. పండ్లపై గట్టిగా, జిడ్డుగా కనిపించే గోధుమ మచ్చలు ఏర్పడవచ్చు.",
                "पत्तियों पर अनियमित, पानी से भीगे जैसे धब्बों के चारों ओर हल्का घेरा हो सकता है। नमी में पत्ती के नीचे सफेद रूई जैसी वृद्धि दिख सकती है; पत्तियाँ भूरी होकर मर सकती हैं। फल पर सख्त, चिकने दिखने वाले भूरे धब्बे बन सकते हैं।",
                ("ncstate_late_blight",),
            )
        ],
        "possible_causes": [
            _item(
                "Late blight is caused by the oomycete Phytophthora infestans and is favored by cool, wet conditions.",
                "లేట్ బ్లైట్‌కు Phytophthora infestans అనే ఓఒమైసీట్ కారణం; చల్లని, తడి పరిస్థితుల్లో ఇది అనుకూలంగా వ్యాపిస్తుంది.",
                "लेट ब्लाइट का कारण Phytophthora infestans नामक ऊमाइसीट है; ठंडी और नम परिस्थितियाँ इसके लिए अनुकूल होती हैं।",
                ("ncstate_late_blight",),
            )
        ],
        "preventive_measures": [
            _item(
                "Avoid prolonged leaf wetness, scout plants regularly, and remove infected plants, fruit, volunteer plants, and weeds as advised by the cited source.",
                "ఆకులు ఎక్కువసేపు తడిగా ఉండకుండా చూడండి, మొక్కలను తరచుగా పరిశీలించండి; సూచించిన మార్గదర్శకం ప్రకారం సోకిన మొక్కలు, పండ్లు, స్వచ్ఛంద మొక్కలు, కలుపు మొక్కలను తొలగించండి.",
                "पत्तियों को लंबे समय तक गीला रहने से बचाएँ, पौधों की नियमित जाँच करें और उद्धृत मार्गदर्शन के अनुसार संक्रमित पौधों, फलों, अपने-आप उगे पौधों और खरपतवारों को हटाएँ।",
                ("ncstate_late_blight",),
            )
        ],
        "safe_next_steps": GENERAL_NEXT_STEPS,
    },
    "Tomato___Bacterial_spot": {
        "crop": _text("Tomato", "టమాటా", "टमाटर"),
        "disease": _text("Bacterial spot", "బాక్టీరియల్ స్పాట్", "बैक्टीरियल स्पॉट"),
        "status": "verified",
        "summary": _text(
            "The following information is based on the cited extension guidance; a photo classifier cannot confirm the disease.",
            "క్రింది సమాచారం సూచించిన వ్యవసాయ విస్తరణ మార్గదర్శకంపై ఆధారపడింది; ఫోటో వర్గీకరణ మోడల్ వ్యాధిని నిర్ధారించలేదు.",
            "नीचे दी गई जानकारी उद्धृत कृषि विस्तार मार्गदर्शन पर आधारित है; तस्वीर से रोग की पुष्टि नहीं होती।",
        ),
        "symptoms": [
            _item(
                "Tomato leaves may develop small, circular, water-soaked spots that turn dark brown or black; a faint yellow halo may occur. Fruit can develop raised, dark, scab-like spots.",
                "టమాటా ఆకులపై చిన్న గుండ్రని, నీటితో తడిసినట్లున్న మచ్చలు ఏర్పడి ముదురు గోధుమ లేదా నల్లగా మారవచ్చు; లేత పసుపు వలయం ఉండవచ్చు. పండ్లపై పైకి లేచినట్లున్న ముదురు పొక్కులాంటి మచ్చలు రావచ్చు.",
                "टमाटर की पत्तियों पर छोटे, गोल, पानी से भीगे जैसे धब्बे बनकर गहरे भूरे या काले हो सकते हैं; हल्का पीला घेरा भी दिख सकता है। फल पर उभरे हुए गहरे, पपड़ी जैसे धब्बे बन सकते हैं।",
                ("ncstate_bacterial_spot",),
            )
        ],
        "possible_causes": [
            _item(
                "Bacterial spot is caused by Xanthomonas bacteria. Infected seed or transplants, wet plant handling, rain splash, and prolonged leaf wetness can contribute to spread.",
                "బాక్టీరియల్ స్పాట్‌కు Xanthomonas బ్యాక్టీరియా కారణం. సోకిన విత్తనాలు లేదా నాట్లు, తడి మొక్కలను తాకడం, వర్షపు చినుకులు, ఆకులు ఎక్కువసేపు తడిగా ఉండటం వ్యాప్తికి తోడ్పడవచ్చు.",
                "बैक्टीरियल स्पॉट का कारण Xanthomonas बैक्टीरिया है। संक्रमित बीज या पौध, गीले पौधों को संभालना, बारिश की छींटें और पत्तियों का लंबे समय तक गीला रहना इसके फैलाव में योगदान दे सकते हैं।",
                ("ncstate_bacterial_spot",),
            )
        ],
        "preventive_measures": [
            _item(
                "Use disease-free seed and transplants, avoid handling wet plants, clean tools and growing surfaces, and rotate to a non-solanaceous crop where locally practical.",
                "వ్యాధిలేని విత్తనాలు, నాట్లను ఉపయోగించండి; తడి మొక్కలను తాకకుండా ఉండండి; పనిముట్లు, పెంపక ఉపరితలాలను శుభ్రపరచండి; స్థానిక పరిస్థితులకు అనుకూలమైతే సోలనేసీ కుటుంబానికి చెందని పంటతో మార్పిడి చేయండి.",
                "रोग-मुक्त बीज और पौध लें, गीले पौधों को न संभालें, औज़ारों और उगाने की सतहों को साफ रखें और स्थानीय रूप से संभव हो तो सोलानेसी परिवार से अलग फसल के साथ चक्र अपनाएँ।",
                ("ncstate_bacterial_spot",),
            )
        ],
        "safe_next_steps": GENERAL_NEXT_STEPS,
    },
    "Corn_(maize)___healthy": {
        "crop": _text("Maize (corn)", "మొక్కజొన్న", "मक्का"),
        "disease": _text("Healthy class", "ఆరోగ్యంగా ఉన్న తరగతి", "स्वस्थ श्रेणी"),
        "status": "general",
        "summary": _text(
            "The model matched its supported healthy-maize class. This image result is not a full crop assessment and does not rule out other problems.",
            "మోడల్ తనలోని ఆరోగ్యమైన మొక్కజొన్న తరగతితో చిత్రాన్ని సరిపోల్చింది. ఈ ఫలితం పూర్తి పంట పరీక్ష కాదు; ఇతర సమస్యలను ఇది తోసిపుచ్చదు.",
            "मॉडल ने तस्वीर को अपनी उपलब्ध स्वस्थ-मक्का श्रेणी से मिलाया है। यह पूरी फसल की जाँच नहीं है और दूसरी समस्याओं को नकारता नहीं है।",
        ),
        "symptoms": [],
        "possible_causes": [],
        "preventive_measures": [],
        "safe_next_steps": GENERAL_NEXT_STEPS,
    },
    "Corn_(maize)___Common_rust_": {
        "crop": _text("Maize (corn)", "మొక్కజొన్న", "मक्का"),
        "disease": _text("Common rust", "కామన్ రస్ట్", "कॉमन रस्ट"),
        "status": "verified",
        "summary": _text(
            "The following information is based on the cited extension guidance; a photo classifier cannot confirm the disease.",
            "క్రింది సమాచారం సూచించిన వ్యవసాయ విస్తరణ మార్గదర్శకంపై ఆధారపడింది; ఫోటో వర్గీకరణ మోడల్ వ్యాధిని నిర్ధారించలేదు.",
            "नीचे दी गई जानकारी उद्धृत कृषि विस्तार मार्गदर्शन पर आधारित है; तस्वीर से रोग की पुष्टि नहीं होती।",
        ),
        "symptoms": [
            _item(
                "Tiny pale flecks on leaves can develop into powdery, brick-red pustules; older pustules may turn black. Severe infection can leave surrounding tissue yellow or dead.",
                "ఆకులపై చిన్న లేత చుక్కలు పొడి లాంటి ఇటుక ఎరుపు పొక్కులుగా మారవచ్చు; పాత పొక్కులు నల్లగా మారవచ్చు. తీవ్రమైనప్పుడు చుట్టుపక్కల కణజాలం పసుపు రంగులోకి మారి చనిపోవచ్చు.",
                "पत्तियों पर छोटे हल्के धब्बे पाउडर जैसे ईंट-लाल फफोलों में बदल सकते हैं; पुराने फफोले काले हो सकते हैं। अधिक संक्रमण में आसपास का ऊतक पीला पड़कर मर सकता है।",
                ("cpn_common_rust",),
            )
        ],
        "possible_causes": [
            _item(
                "Common rust is caused by the fungus Puccinia sorghi. High humidity and moderate temperatures can favor its development.",
                "కామన్ రస్ట్‌కు Puccinia sorghi అనే శిలీంధ్రం కారణం. అధిక తేమ, మితమైన ఉష్ణోగ్రతలు వ్యాధి అభివృద్ధికి అనుకూలంగా ఉండవచ్చు.",
                "कॉमन रस्ट का कारण Puccinia sorghi नामक कवक है। अधिक नमी और मध्यम तापमान इसके विकास के अनुकूल हो सकते हैं।",
                ("cpn_common_rust",),
            )
        ],
        "preventive_measures": [
            _item(
                "The cited source notes that resistant hybrids are available. Ask a local agricultural adviser which varieties are suitable for the region.",
                "సూచించిన మూలంలో నిరోధక హైబ్రిడ్ రకాలు అందుబాటులో ఉన్నాయని పేర్కొంది. మీ ప్రాంతానికి సరిపోయే రకాల కోసం స్థానిక వ్యవసాయ సలహాదారుని అడగండి.",
                "उद्धृत स्रोत के अनुसार प्रतिरोधी हाइब्रिड उपलब्ध हैं। अपने क्षेत्र के लिए उपयुक्त किस्मों के बारे में स्थानीय कृषि सलाहकार से पूछें।",
                ("cpn_common_rust",),
            )
        ],
        "safe_next_steps": GENERAL_NEXT_STEPS,
    },
    "Corn_(maize)___Northern_Leaf_Blight": {
        "crop": _text("Maize (corn)", "మొక్కజొన్న", "मक्का"),
        "disease": _text(
            "Northern corn leaf blight",
            "నార్తర్న్ కార్న్ లీఫ్ బ్లైట్",
            "नॉर्दर्न कॉर्न लीफ ब्लाइट",
        ),
        "status": "verified",
        "summary": _text(
            "The following information is based on the cited extension guidance; a photo classifier cannot confirm the disease.",
            "క్రింది సమాచారం సూచించిన వ్యవసాయ విస్తరణ మార్గదర్శకంపై ఆధారపడింది; ఫోటో వర్గీకరణ మోడల్ వ్యాధిని నిర్ధారించలేదు.",
            "नीचे दी गई जानकारी उद्धृत कृषि विस्तार मार्गदर्शन पर आधारित है; तस्वीर से रोग की पुष्टि नहीं होती।",
        ),
        "symptoms": [
            _item(
                "Long, cigar-shaped leaf lesions often begin on lower leaves. They may change from gray-green to pale gray or tan; dark gray spores may appear in moist conditions.",
                "కింది ఆకులపై పొడవైన, సిగార్ ఆకారపు మచ్చలు మొదలవచ్చు. అవి బూడిద-ఆకుపచ్చ నుంచి లేత బూడిద లేదా గోధుమ రంగులోకి మారవచ్చు; తేమలో ముదురు బూడిద బీజాలు కనిపించవచ్చు.",
                "निचली पत्तियों पर लंबे, सिगार के आकार के धब्बे शुरू हो सकते हैं। वे धूसर-हरे से हल्के धूसर या भूरे हो सकते हैं; नमी में गहरे धूसर बीजाणु दिख सकते हैं।",
                ("cpn_northern_leaf_blight",),
            )
        ],
        "possible_causes": [
            _item(
                "Northern corn leaf blight is caused by the fungus Setosphaeria turcica. It can survive in corn residue; wind and splashing water disperse spores.",
                "నార్తర్న్ కార్న్ లీఫ్ బ్లైట్‌కు Setosphaeria turcica అనే శిలీంధ్రం కారణం. మొక్కజొన్న అవశేషాల్లో ఇది నిలిచి ఉండవచ్చు; గాలి, నీటి చినుకులు బీజాలను వ్యాప్తి చేస్తాయి.",
                "नॉर्दर्न कॉर्न लीफ ब्लाइट का कारण Setosphaeria turcica नामक कवक है। यह मक्का-अवशेषों में रह सकता है; हवा और पानी की छींटें बीजाणुओं को फैलाती हैं।",
                ("cpn_northern_leaf_blight",),
            )
        ],
        "preventive_measures": [
            _item(
                "The cited source recommends resistant hybrids, crop rotation, and reducing surface residue where suitable for local farming practice.",
                "సూచించిన మూలం నిరోధక హైబ్రిడ్లు, పంట మార్పిడి, స్థానిక సాగు పద్ధతులకు అనుకూలమైతే నేలపై పంట అవశేషాలను తగ్గించడాన్ని సూచిస్తుంది.",
                "उद्धृत स्रोत प्रतिरोधी हाइब्रिड, फसल चक्र और स्थानीय खेती के लिए उपयुक्त होने पर सतह के अवशेष कम करने की सलाह देता है।",
                ("cpn_northern_leaf_blight",),
            )
        ],
        "safe_next_steps": GENERAL_NEXT_STEPS,
    },
    "Grape___healthy": {
        "crop": _text("Grape", "ద్రాక్ష", "अंगूर"),
        "disease": _text("Healthy class", "ఆరోగ్యంగా ఉన్న తరగతి", "स्वस्थ श्रेणी"),
        "status": "general",
        "summary": _text(
            "The model matched its supported healthy-grape class. This image result is not a full crop assessment and does not rule out other problems.",
            "మోడల్ తనలోని ఆరోగ్యమైన ద్రాక్ష తరగతితో చిత్రాన్ని సరిపోల్చింది. ఈ ఫలితం పూర్తి పంట పరీక్ష కాదు; ఇతర సమస్యలను ఇది తోసిపుచ్చదు.",
            "मॉडल ने तस्वीर को अपनी उपलब्ध स्वस्थ-अंगूर श्रेणी से मिलाया है। यह पूरी फसल की जाँच नहीं है और दूसरी समस्याओं को नकारता नहीं है।",
        ),
        "symptoms": [],
        "possible_causes": [],
        "preventive_measures": [],
        "safe_next_steps": GENERAL_NEXT_STEPS,
    },
    "Grape___Black_rot": {
        "crop": _text("Grape", "ద్రాక్ష", "अंगूर"),
        "disease": _text("Black rot", "బ్లాక్ రాట్", "ब्लैक रॉट"),
        "status": "limited",
        "summary": _text(
            "The model label is recognized, but reviewed source-backed disease details are not yet available in this knowledge base.",
            "మోడల్ లేబుల్ గుర్తించబడింది; అయితే ఈ జ్ఞానభాండాగారంలో ధృవీకరించిన మూలాల ఆధారిత వ్యాధి వివరాలు ఇంకా లేవు.",
            "मॉडल की श्रेणी पहचानी गई है, लेकिन इस ज्ञान-संग्रह में स्रोतों से सत्यापित रोग-विवरण अभी उपलब्ध नहीं हैं।",
        ),
        "symptoms": [],
        "possible_causes": [],
        "preventive_measures": [],
        "safe_next_steps": GENERAL_NEXT_STEPS,
    },
    "Grape___Esca_(Black_Measles)": {
        "crop": _text("Grape", "ద్రాక్ష", "अंगूर"),
        "disease": _text("Esca (black measles)", "ఎస్కా (బ్లాక్ మీజిల్స్)", "एस्का (ब्लैक मीसल्स)"),
        "status": "limited",
        "summary": _text(
            "The model label is recognized, but reviewed source-backed disease details are not yet available in this knowledge base.",
            "మోడల్ లేబుల్ గుర్తించబడింది; అయితే ఈ జ్ఞానభాండాగారంలో ధృవీకరించిన మూలాల ఆధారిత వ్యాధి వివరాలు ఇంకా లేవు.",
            "मॉडल की श्रेणी पहचानी गई है, लेकिन इस ज्ञान-संग्रह में स्रोतों से सत्यापित रोग-विवरण अभी उपलब्ध नहीं हैं।",
        ),
        "symptoms": [],
        "possible_causes": [],
        "preventive_measures": [],
        "safe_next_steps": GENERAL_NEXT_STEPS,
    },
}
