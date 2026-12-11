import json
import os
import re
from dataclasses import dataclass, asdict
from typing import Dict, List, Optional, Tuple
import requests

STOP_WORDS = {
    "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for", "of",
    "with", "by", "from", "as", "is", "are", "was", "were", "be", "been", "being",
    "have", "has", "had", "do", "does", "did", "will", "would", "should", "could",
    "can", "may", "might", "must", "i", "me", "my", "we", "our", "you", "your",
    "please", "find", "show", "give", "get", "want", "need", "like", "looking",
    "search", "learn", "study", "understand", "watch", "video", "videos", "class",
    "classes", "tutorial", "tutorials", "course", "courses", "lecture", "lectures",
    "best", "good", "top", "great", "about", "how", "what", "explain", "teach",
    "some", "only", "more", "just", "make", "it", "those", "them", "this", "that",
}

SPELL_CORRECTION_MAP = {
    "pythn": "python",
    "pyhton": "python",
    "pythno": "python",
    "phyton": "python",
    "tutorails": "tutorial",
    "tutroial": "tutorial",
    "tutuorial": "tutorial",
    "tutoral": "tutorial",
    "tutorals": "tutorial",
    "beginer": "beginner",
    "beginers": "beginner",
    "begineer": "beginner",
    "begginer": "beginner",
    "intermidiate": "intermediate",
    "intermedite": "intermediate",
    "advnced": "advanced",
    "advacned": "advanced",
    "progamming": "programming",
    "programing": "programming",
    "programmin": "programming",
    "algoritm": "algorithm",
    "algorthm": "algorithm",
    "algoritms": "algorithm",
    "algorithims": "algorithm",
    "normlization": "normalization",
    "normalisation": "normalization",
    "normalzation": "normalization",
    "operatng": "operating",
    "systms": "systems",
    "systm": "system",
    "datbase": "database",
    "databse": "database",
    "databas": "database",
    "javscript": "javascript",
    "jvascript": "javascript",
    "javascrpt": "javascript",
    "strctures": "structures",
    "structres": "structures",
    "machien": "machine",
    "learing": "learning",
    "lerning": "learning",
    "recurson": "recursion",
    "inheritence": "inheritance",
    "polymorfism": "polymorphism",
}

ACRONYM_EXPANSIONS: Dict[str, List[str]] = {
    "os": ["operating", "systems"],
    "dbms": ["database", "management", "systems"],
    "rdbms": ["relational", "database"],
    "dsa": ["data", "structures", "algorithms"],
    "daa": ["design", "analysis", "algorithms"],
    "oop": ["object", "oriented", "programming"],
    "oops": ["object", "oriented", "programming"],
    "cn": ["computer", "networks"],
    "ml": ["machine", "learning"],
    "dl": ["deep", "learning"],
}

SUBJECT_RULES: List[Tuple[str, List[str]]] = [
    (
        "Database Management Systems (DBMS)",
        [r"\bdbms\b", r"\brdbms\b", r"\bdatabase\s+management\b", r"\bnormalization\b", r"\b1nf\b", r"\b2nf\b", r"\b3nf\b", r"\bbcnf\b", r"\ber\s*diagram\b", r"\bacid\b"],
    ),
    (
        "SQL & MySQL",
        [r"\bsql\b", r"\bmysql\b", r"\boracle\s*sql\b", r"\bpl/?sql\b", r"\bpostgres", r"\bjoins?\b"],
    ),
    (
        "Python Programming",
        [r"\bpython\b", r"\bdjango\b", r"\bflask\b", r"\bpandas\b", r"\bnumpy\b"],
    ),
    (
        "Java Programming",
        [r"\bjava\b", r"\bspring\s*boot\b", r"\bjvm\b", r"\bjdbc\b"],
    ),
    (
        "Machine Learning",
        [r"\bmachine\s*learning\b", r"\bml\b", r"\bdeep\s*learning\b", r"\bneural\s*network", r"\bregression\b", r"\bclassification\b"],
    ),
    (
        "Operating Systems",
        [r"\boperating\s*systems?\b", r"\bos\b", r"\bcpu\s*scheduling\b", r"\bdeadlock", r"\bpaging\b", r"\bvirtual\s*memory\b", r"\bsemaphore"],
    ),
    (
        "Data Structures & Algorithms",
        [r"\bdata\s*structures?\b", r"\bdsa\b", r"\bdaa\b", r"\balgorithms?\b", r"\bbinary\s*tree", r"\blinked\s*list", r"\bdynamic\s*programming\b"],
    ),
    (
        "Web Development",
        [r"\bhtml\b", r"\bcss\b", r"\bjavascript\b", r"\breact\b", r"\bnode\.?js\b", r"\bfull\s*stack\b", r"\brest\s*api\b"],
    ),
    (
        "Computer Networks",
        [r"\bcomputer\s*networks?\b", r"\bcn\b", r"\bosi\s*model\b", r"\btcp\/?ip\b", r"\bsubnetting\b", r"\bhttp\b", r"\bdns\b"],
    ),
    (
        "C & C++ Programming",
        [r"\bc\+\+\b", r"\bcpp\b", r"(?:^|\s)c(?:\s+programming|\s+language|\s+tutorial|\s+basics|\s*$)"],
    ),
]

SUBTOPIC_PATTERNS: List[Tuple[str, str]] = [
    ("Object Oriented Programming", r"\b(oop|oops|object\s*oriented)\b"),
    ("Database Normalization", r"\b(normalization|1nf|2nf|3nf|bcnf)\b"),
    ("CPU Scheduling", r"\b(cpu\s*scheduling|scheduling|round\s*robin|fcfs|sjf)\b"),
    ("Deadlocks & Memory Management", r"\b(deadlock|paging|virtual\s*memory|semaphore)\b"),
    ("Recursion & Dynamic Programming", r"\b(recursion|dynamic\s*programming)\b"),
    ("Trees & Graphs", r"\b(binary\s*tree|trees?|graphs?|bfs|dfs)\b"),
    ("SQL Queries & Joins", r"\b(sql|joins?|ddl|dml|subquer(?:y|ies))\b"),
    ("Exception Handling", r"\bexception\s*handling\b"),
    ("OSI Model & TCP/IP", r"\b(osi\s*model|tcp\/?ip|subnetting)\b"),
]


@dataclass
class QueryAnalysis:
    originalQuery: str
    cleanedQuery: str
    subject: str
    learningLevel: str
    keywords: List[str]
    optimizedQuery: str
    aiEnhanced: bool = False
    subtopic: Optional[str] = None
    preferPriorityChannel: bool = False

    def to_dict(self) -> dict:
        return asdict(self)


def validate_user_query(raw_input: object) -> Tuple[bool, Optional[str], Optional[str]]:
    if not isinstance(raw_input, str):
        return False, None, "Please enter a valid text search query."

    cleaned = re.sub(r"[\x00-\x1f\x7f]", " ", raw_input)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()

    if not cleaned:
        return (
            False,
            None,
            'Please enter a topic or question (for example: "Learn Python" or "DBMS normalization").',
        )

    if len(cleaned) < 2:
        return (
            False,
            None,
            "Your search query is too short. Try entering at least a subject or keyword.",
        )

    if len(cleaned) > 250:
        return False, None, "Please keep your search query under 250 characters."

    if not re.search(r"[a-zA-Z0-9]", cleaned):
        return (
            False,
            None,
            "Please include words or letters describing the tutorial you want to find.",
        )

    return True, cleaned, None


def apply_spell_correction(text: str) -> str:
    corrected_words: List[str] = []
    for word in text.split():
        match = re.match(r"^([^a-zA-Z0-9]*)([a-zA-Z0-9+#./-]+)([^a-zA-Z0-9]*)$", word)
        if not match:
            corrected_words.append(word)
            continue
        prefix, core, suffix = match.groups()
        fixed = SPELL_CORRECTION_MAP.get(core.lower())
        corrected_words.append(f"{prefix}{fixed}{suffix}" if fixed else word)
    return " ".join(corrected_words)


def detect_learning_level(text: str) -> str:
    lower = apply_spell_correction(text).lower()
    if re.search(r"\b(beginner|beginners|basic|basics|intro|introduction|scratch|zero|starting|fundamentals|101|crash\s*course)\b", lower):
        return "beginner"
    if re.search(r"\b(intermediate|practical|projects?|hands-on|real-world)\b", lower):
        return "intermediate"
    if re.search(r"\b(advanced|expert|deep\s*dive|internals|masterclass|optimization|system\s*design|in-depth|full\s*course)\b", lower):
        return "advanced"
    return "all levels"


def detect_subject(text: str) -> str:
    corrected = apply_spell_correction(text)
    for subject, patterns in SUBJECT_RULES:
        for pattern in patterns:
            if re.search(pattern, corrected, flags=re.IGNORECASE):
                return subject
    return "General Computer Science & Technology"


def detect_subtopic(text: str) -> Optional[str]:
    corrected = apply_spell_correction(text)
    for label, pattern in SUBTOPIC_PATTERNS:
        if re.search(pattern, corrected, flags=re.IGNORECASE):
            return label
    return None


def detect_priority_channel_preference(text: str) -> bool:
    return bool(re.search(r"\b(chaithu\s*techs?\s*247|chaithutechs|from\s+chaithu|priority\s+channel)\b", text, flags=re.IGNORECASE))


PLURAL_SINGULAR_MAP = {
    "beginners": "beginner",
    "tutorials": "tutorial",
    "classes": "class",
    "courses": "course",
    "lectures": "lecture",
    "basics": "basic",
    "fundamentals": "fundamental",
    "projects": "project",
    "examples": "example",
    "concepts": "concept",
    "programs": "program",
    "languages": "language",
    "exercises": "exercise",
    "interviews": "interview",
    "questions": "question",
}


def normalize_query_token(token: str) -> str:
    clean = token.lower().strip()
    spell_fixed = SPELL_CORRECTION_MAP.get(clean, clean)
    return PLURAL_SINGULAR_MAP.get(spell_fixed, spell_fixed)


def extract_keywords(cleaned_query: str) -> List[str]:
    tokens = re.sub(r"[^a-z0-9+#/.\s-]", " ", cleaned_query.lower()).split()
    cleaned_tokens = [normalize_query_token(t.strip(".-")) for t in tokens if t.strip(".-")]

    seen = set()
    keywords: List[str] = []

    for token in cleaned_tokens:
        if token in STOP_WORDS or token in {"chaithutechs247", "chaithutechs"}:
            continue
        if len(token) == 1 and token not in {"c", "r"}:
            continue
        if token not in seen:
            seen.add(token)
            keywords.append(token)

    if not keywords:
        for token in cleaned_tokens:
            if token in {"chaithutechs247", "chaithutechs"}:
                continue
            if token not in seen:
                seen.add(token)
                keywords.append(token)

    return keywords[:8]


def expand_acronyms_in_terms(tokens: List[str]) -> List[str]:
    expanded: List[str] = []
    seen = set()
    for token in tokens:
        clean = normalize_query_token(token)
        if not clean:
            continue
        if clean not in seen:
            seen.add(clean)
            expanded.append(clean)
        for part in ACRONYM_EXPANSIONS.get(clean, []):
            norm_part = normalize_query_token(part)
            if norm_part not in seen:
                seen.add(norm_part)
                expanded.append(norm_part)
    return expanded


def _deduplicate_words(query: str) -> str:
    seen = set()
    result: List[str] = []
    for raw_word in query.strip().split():
        normalized = normalize_query_token(raw_word)
        if not normalized or normalized in seen:
            continue
        seen.add(normalized)
        result.append(normalized)
    return " ".join(result)


_LEVEL_TOKENS = {"beginner", "intermediate", "advanced"}


def _is_follow_up_refinement(
    cleaned_query: str,
    detected_subject: str,
    previous_context: Optional[Dict] = None,
) -> bool:
    if not previous_context:
        return False
    prev_subject = previous_context.get("subject")
    if not prev_subject or prev_subject == "General Computer Science & Technology":
        return False
    if detected_subject != "General Computer Science & Technology":
        return False
    word_count = len(cleaned_query.strip().split())
    has_cue = bool(
        re.search(
            r"\b(only|more|just|instead|filter|beginner|beginners|intermediate|advanced|crash\s*course|full\s*course|chaithu|chaithutechs247|priority|examples?)\b",
            cleaned_query,
            flags=re.IGNORECASE,
        )
    )
    return has_cue and word_count <= 8


def process_natural_language_query(
    raw_input: str,
    previous_context: Optional[Dict] = None,
) -> QueryAnalysis:
    valid, cleaned, _ = validate_user_query(raw_input)
    cleaned_query = cleaned if valid and cleaned else str(raw_input).strip()
    spell_corrected = apply_spell_correction(cleaned_query)

    learning_level = detect_learning_level(spell_corrected)
    subject = detect_subject(spell_corrected)
    subtopic = detect_subtopic(spell_corrected)
    prefer_priority = detect_priority_channel_preference(spell_corrected)
    keywords = extract_keywords(spell_corrected)

    if _is_follow_up_refinement(spell_corrected, subject, previous_context) and previous_context:
        subject = str(previous_context.get("subject") or subject)
        subtopic = subtopic or previous_context.get("subtopic")
        prev_keywords = [
            kw
            for kw in (previous_context.get("keywords") or [])
            if isinstance(kw, str) and not (learning_level != "all levels" and kw.lower() in _LEVEL_TOKENS)
        ]
        merged: List[str] = []
        seen = set()
        for kw in prev_keywords + keywords:
            norm = normalize_query_token(kw)
            if not norm or norm in seen:
                continue
            seen.add(norm)
            merged.append(norm)
        if merged:
            keywords = merged[:8]

    expanded_terms = expand_acronyms_in_terms(keywords)
    base_terms = " ".join(expanded_terms) if expanded_terms else spell_corrected
    has_explicit_format_kw = any(
        k in {"tutorial", "course", "lecture", "class", "explained"} for k in keywords
    )
    has_course_or_lecture_signal = bool(
        re.search(r"\b(courses?|lectures?|explained)\b", spell_corrected, flags=re.IGNORECASE)
    )
    has_level_keyword = learning_level != "all levels" and any(
        kw == learning_level or kw.startswith(learning_level) for kw in keywords
    )
    level_term = f" {learning_level}" if learning_level != "all levels" and not has_level_keyword else ""

    if has_explicit_format_kw:
        suffix = ""
    elif has_course_or_lecture_signal:
        suffix = " lecture" if re.search(r"\blectures?\b", spell_corrected, flags=re.IGNORECASE) else " course"
    else:
        suffix = " tutorial"

    optimized_query = _deduplicate_words(f"{base_terms}{level_term}{suffix}")

    return QueryAnalysis(
        originalQuery=raw_input,
        cleanedQuery=cleaned_query,
        subject=subject,
        subtopic=subtopic,
        learningLevel=learning_level,
        keywords=keywords,
        optimizedQuery=optimized_query,
        aiEnhanced=False,
        preferPriorityChannel=prefer_priority,
    )


def enhance_query_with_gemini(
    raw_input: str,
    base_analysis: QueryAnalysis,
    previous_context: Optional[Dict] = None,
) -> QueryAnalysis:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "MY_GEMINI_API_KEY":
        return base_analysis

    context_line = ""
    if previous_context and previous_context.get("subject"):
        context_line = (
            f'\nPrevious search context: subject="{previous_context.get("subject", "")}", '
            f'subtopic="{previous_context.get("subtopic", "")}", '
            f'level="{previous_context.get("learningLevel", "all levels")}", '
            f'optimizedQuery="{previous_context.get("optimizedQuery", "")}". '
            "If the new query is a follow-up refinement, preserve and refine the prior subject/topic."
        )

    endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
    payload = {
        "systemInstruction": {
            "parts": [
                {
                    "text": (
                        "You are an educational NLP query optimizer for YouTube video search. "
                        "Extract subject, subtopic (or empty string), learning_level (beginner, intermediate, advanced, or all levels), "
                        "up to 6 concise spell-corrected lowercase keywords with acronyms expanded cleanly, "
                        "preferPriorityChannel boolean, and a clean 3-6 word optimized_query with no duplicates."
                    )
                }
            ]
        },
        "contents": [
            {
                "role": "user",
                "parts": [
                    {
                        "text": f'Analyze this student educational search query.\nUser query: "{base_analysis.cleanedQuery}"{context_line}'
                    }
                ],
            }
        ],
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseSchema": {
                "type": "OBJECT",
                "properties": {
                    "subject": {"type": "STRING"},
                    "subtopic": {"type": "STRING"},
                    "learning_level": {"type": "STRING"},
                    "keywords": {"type": "ARRAY", "items": {"type": "STRING"}},
                    "optimized_query": {"type": "STRING"},
                    "preferPriorityChannel": {"type": "BOOLEAN"},
                },
                "required": [
                    "subject",
                    "subtopic",
                    "learning_level",
                    "keywords",
                    "optimized_query",
                    "preferPriorityChannel",
                ],
            },
        },
    }

    try:
        resp = requests.post(endpoint, json=payload, timeout=3.5)
        if not resp.ok:
            return base_analysis
        body = resp.json()
        candidates = body.get("candidates") or []
        parts = (candidates[0].get("content") or {}).get("parts") or [] if candidates else []
        raw_text = (parts[0].get("text") or "").strip() if parts else ""
        if not raw_text:
            return base_analysis

        parsed = json.loads(raw_text)
        level_lower = str(parsed.get("learning_level", "")).lower()
        valid_level = (
            level_lower
            if level_lower in {"beginner", "intermediate", "advanced"}
            else base_analysis.learningLevel
        )

        raw_keywords = parsed.get("keywords")
        safe_keywords: List[str] = []
        if isinstance(raw_keywords, list):
            seen = set()
            for kw in raw_keywords:
                if not isinstance(kw, str) or not kw.strip():
                    continue
                norm = normalize_query_token(kw.strip())
                if norm and norm not in seen:
                    seen.add(norm)
                    safe_keywords.append(norm)
                if len(safe_keywords) >= 8:
                    break

        opt_raw = str(parsed.get("optimized_query") or "").strip()
        safe_optimized = (
            _deduplicate_words(opt_raw)[:120] if len(opt_raw) >= 2 else base_analysis.optimizedQuery
        )

        parsed_subject = str(parsed.get("subject") or "").strip()
        resolved_subject = (
            base_analysis.subject
            if base_analysis.subject != "General Computer Science & Technology"
            else (parsed_subject or base_analysis.subject)
        )
        parsed_subtopic = str(parsed.get("subtopic") or "").strip()
        resolved_subtopic = parsed_subtopic or base_analysis.subtopic

        return QueryAnalysis(
            originalQuery=raw_input,
            cleanedQuery=base_analysis.cleanedQuery,
            subject=resolved_subject,
            subtopic=resolved_subtopic,
            learningLevel=valid_level,
            keywords=safe_keywords if safe_keywords else base_analysis.keywords,
            optimizedQuery=safe_optimized,
            aiEnhanced=True,
            preferPriorityChannel=bool(parsed.get("preferPriorityChannel")) or base_analysis.preferPriorityChannel,
        )
    except Exception:
        return base_analysis
