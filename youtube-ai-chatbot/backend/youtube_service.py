import html
import math
import os
import re
import time
from typing import Dict, List, Optional
import requests

from backend.nlp_processor import QueryAnalysis

PRIORITY_CHANNEL_NAME = "CHAITHUTECHS247"
PRIORITY_CHANNEL_HANDLE = "chaithutechs247"
PRIORITY_CHANNEL_URL = "https://www.youtube.com/@chaithutechs247"

YOUTUBE_CHANNELS_URL = "https://www.googleapis.com/youtube/v3/channels"
YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search"
YOUTUBE_VIDEOS_URL = "https://www.googleapis.com/youtube/v3/videos"

_cached_priority_channel_id: Optional[str] = None
_last_failed_lookup_at: float = 0.0
_CHANNEL_RETRY_SECONDS = 300.0
_SEARCH_CACHE_TTL_SECONDS = 600.0
_search_cache: Dict[str, tuple[float, Dict]] = {}


class YouTubeServiceError(Exception):
    def __init__(self, status_code: int, user_message: str):
        super().__init__(user_message)
        self.status_code = status_code
        self.user_message = user_message


def is_target_channel_video(
    channel_title: str,
    channel_id: str,
    resolved_target_channel_id: Optional[str] = None,
) -> bool:
    normalized_title = channel_title.lower().replace(" ", "")
    if PRIORITY_CHANNEL_HANDLE in normalized_title:
        return True
    if resolved_target_channel_id and channel_id == resolved_target_channel_id:
        return True
    return False


GENERIC_MODIFIERS = {
    "programming", "beginner", "beginners", "intermediate", "advanced",
    "tutorial", "tutorials", "course", "courses", "class", "classes",
    "basic", "basics", "fundamental", "fundamentals", "language", "languages",
    "introduction", "intro", "concept", "concepts", "project", "projects",
    "coding", "full", "learn", "learning",
}

SUBJECT_RELEVANCE_RULES = {
    "Python Programming": {
        "core_terms": ["python", "python3", "py"],
        "subtopic_terms": [
            "oop", "object oriented", "recursion", "exception handling",
            "loops", "functions", "list", "tuple", "dictionary", "dictionaries",
            "lambda", "file handling", "django", "flask", "pandas", "numpy",
            "sqlite3", "fastapi", "tkinter",
        ],
        "conflicting_terms": ["java", "jdbc", "jsp", "servlet", "spring boot", "c++", "cpp"],
        "framework_penalty_terms": ["django", "flask", "fastapi", "selenium"],
    },
    "Java Programming": {
        "core_terms": ["java", "core java", "jdk", "jvm"],
        "subtopic_terms": [
            "oop", "object oriented", "inheritance", "polymorphism",
            "collections", "multithreading", "spring boot", "jdbc",
            "jsp", "servlet", "hibernate",
        ],
        "conflicting_terms": ["python", "django", "flask", "javascript"],
        "framework_penalty_terms": ["jsp", "servlet", "spring", "hibernate", "jdbc", "struts", "swing", "javafx", "netbeans", "tomcat"],
    },
    "Database Management Systems (DBMS)": {
        "core_terms": [
            "dbms", "database", "database management", "rdbms", "normalization",
            "1nf", "2nf", "3nf", "bcnf", "er diagram", "relational algebra",
            "acid", "sql", "mysql", "oracle",
        ],
        "subtopic_terms": ["transactions", "indexing", "functional dependency", "joins", "ddl", "dml"],
        "conflicting_terms": [],
        "framework_penalty_terms": [],
    },
    "SQL & MySQL": {
        "core_terms": ["sql", "mysql", "oracle", "postgres", "postgresql", "pl/sql", "plsql", "sqlite", "sqlite3", "dbms"],
        "subtopic_terms": ["joins", "ddl", "dml", "subquery", "queries"],
        "conflicting_terms": [],
        "framework_penalty_terms": [],
    },
    "Machine Learning": {
        "core_terms": ["machine learning", "ml", "deep learning", "neural network", "neural networks"],
        "subtopic_terms": ["supervised", "unsupervised", "regression", "classification", "scikit", "sklearn", "tensorflow", "pytorch", "gradient"],
        "conflicting_terms": [],
        "framework_penalty_terms": [],
    },
    "Operating Systems": {
        "core_terms": [
            "operating system", "operating systems", "os", "cpu scheduling",
            "deadlock", "deadlocks", "paging", "virtual memory", "semaphore",
            "process synchronization", "round robin", "fcfs", "sjf", "banker",
        ],
        "subtopic_terms": ["scheduling", "threads", "processes", "linux"],
        "conflicting_terms": [],
        "framework_penalty_terms": [],
    },
    "Data Structures & Algorithms": {
        "core_terms": [
            "data structure", "data structures", "dsa", "daa", "algorithm", "algorithms",
            "binary tree", "binary search", "linked list", "dynamic programming", "recursion",
            "sorting", "merge sort", "quick sort", "bubble sort", "insertion sort",
            "selection sort", "stack", "queue", "graph", "arrays", "trees", "heap",
            "trie", "hash table", "bfs", "dfs", "bst",
        ],
        "subtopic_terms": ["leetcode", "hash", "complexity", "time complexity"],
        "conflicting_terms": [],
        "framework_penalty_terms": [],
    },
    "Web Development": {
        "core_terms": ["html", "css", "javascript", "js", "react", "node", "nodejs", "node.js", "express", "rest api", "full stack", "web"],
        "subtopic_terms": ["frontend", "backend", "api", "http"],
        "conflicting_terms": [],
        "framework_penalty_terms": [],
    },
    "Computer Networks": {
        "core_terms": ["computer network", "computer networks", "networking", "osi", "tcp", "ip", "subnetting", "dns", "http"],
        "subtopic_terms": ["osi model", "tcp/ip", "routing", "protocol"],
        "conflicting_terms": [],
        "framework_penalty_terms": [],
    },
    "C & C++ Programming": {
        "core_terms": ["c++", "cpp", "c programming", "c language", "in c", "c"],
        "subtopic_terms": ["pointers", "struct", "arrays", "functions", "recursion", "oop"],
        "conflicting_terms": ["python", "java", "javascript"],
        "framework_penalty_terms": [],
    },
}

CODING_CHALLENGE_PATTERN = re.compile(
    r"\b(leetcode|hackerrank|codechef|codeforces|gfg|geeksforgeeks|tcs\s*nqt|coding\s*target|placement|factorial\s+of|fibonacci|palindrome|armstrong|prime\s+number|two\s+sum|reverse\s+a?\s*string|interview\s*problem)\b",
    flags=re.IGNORECASE,
)


def is_coding_challenge_video(video: Dict) -> bool:
    haystack = f"{video.get('title', '')} {video.get('description', '')}"
    return bool(CODING_CHALLENGE_PATTERN.search(haystack))


FUNDAMENTALS_BOOST_TERMS = [
    "fundamental", "fundamentals", "basic", "basics", "beginner", "beginners",
    "introduction", "intro", "oop", "classes", "variables", "loops",
    "functions", "arrays", "syntax", "complete", "full course", "core",
    "fibonacci", "factorial",
]


def _text_matches_keyword(haystack_lower: str, keyword: str) -> bool:
    clean = keyword.lower().strip()
    if not clean:
        return False
    if re.match(r"^[a-z0-9+#./-]+$", clean):
        return bool(re.search(rf"(?:^|[^a-z0-9+#]){re.escape(clean)}(?:$|[^a-z0-9+#])", haystack_lower))
    return bool(re.search(rf"(?:^|[^a-z0-9]){re.escape(clean)}(?:$|[^a-z0-9])", haystack_lower))


def compute_keyword_relevance(video: Dict, keywords: List[str]) -> int:
    if not keywords:
        return 0
    haystack = f"{video.get('title', '')} {video.get('description', '')}".lower()
    return sum(1 for kw in keywords if _text_matches_keyword(haystack, kw))


def score_priority_video_relevance(
    video: Dict,
    keywords: List[str],
    subject: Optional[str] = None,
    cleaned_query: Optional[str] = None,
) -> tuple[bool, int, int]:
    title_lower = str(video.get("title", "")).lower()
    desc_lower = str(video.get("description", "")).lower()
    full_text_lower = f"{title_lower} {desc_lower}"
    query_lower = (cleaned_query or " ".join(keywords)).lower()

    rule = SUBJECT_RELEVANCE_RULES.get(subject) if subject else None
    tier = 2 if is_coding_challenge_video(video) else 1

    if rule:
        requested_subtopics = [t for t in rule["subtopic_terms"] if _text_matches_keyword(query_lower, t)]
        required_core_terms = rule["core_terms"] + requested_subtopics

        has_core_in_title = any(_text_matches_keyword(title_lower, t) for t in required_core_terms)
        has_core_in_desc = any(_text_matches_keyword(desc_lower, t) for t in required_core_terms)

        if not has_core_in_title and not has_core_in_desc:
            return False, 0, tier

        unrequested_conflicts = [t for t in rule["conflicting_terms"] if not _text_matches_keyword(query_lower, t)]
        if any(_text_matches_keyword(title_lower, t) for t in unrequested_conflicts) and not has_core_in_title:
            return False, 0, tier

        unrequested_frameworks = [
            fw for fw in rule["framework_penalty_terms"] if not _text_matches_keyword(query_lower, fw)
        ]
        has_fw_in_title = any(_text_matches_keyword(title_lower, fw) for fw in unrequested_frameworks)
        has_fw_in_desc = any(_text_matches_keyword(desc_lower, fw) for fw in unrequested_frameworks)

        if has_fw_in_title and not has_core_in_title:
            return False, 0, tier

        score = 0
        if has_core_in_title:
            score += 15
        elif has_core_in_desc:
            score += 4

        specific_keywords = [kw for kw in keywords if kw.lower() not in GENERIC_MODIFIERS]
        active_keywords = specific_keywords if specific_keywords else keywords
        for kw in active_keywords:
            if _text_matches_keyword(title_lower, kw):
                score += 4
            elif _text_matches_keyword(desc_lower, kw):
                score += 1

        for sub in rule["subtopic_terms"]:
            if _text_matches_keyword(title_lower, sub):
                score += 2

        if not requested_subtopics:
            for term in FUNDAMENTALS_BOOST_TERMS:
                if _text_matches_keyword(title_lower, term):
                    score += 3

        if has_fw_in_title:
            score -= 12
        elif has_fw_in_desc and not has_core_in_title:
            score -= 8

        return score > 0, score, tier

    specific_keywords = [kw for kw in keywords if kw.lower() not in GENERIC_MODIFIERS]
    active_keywords = specific_keywords if specific_keywords else keywords
    if not active_keywords:
        return False, 0, tier

    score = 0
    for kw in active_keywords:
        if _text_matches_keyword(title_lower, kw):
            score += 8
        elif _text_matches_keyword(desc_lower, kw):
            score += 2

    matched_any = any(_text_matches_keyword(full_text_lower, kw) for kw in active_keywords)
    return (matched_any and score > 0), score, tier


def merge_and_prioritize_videos(
    channel_videos: List[Dict],
    general_videos: List[Dict],
    keywords: List[str],
    max_total: int = 10,
    subject: Optional[str] = None,
    cleaned_query: Optional[str] = None,
    resolved_channel_id: Optional[str] = None,
) -> List[Dict]:
    seen = set()
    prioritized_candidates: List[tuple[int, int, Dict]] = []
    general: List[Dict] = []

    for video in channel_videos:
        vid = video.get("videoId")
        if not vid or vid in seen:
            continue
        eligible, score, tier = score_priority_video_relevance(video, keywords, subject, cleaned_query)
        if not eligible:
            continue
        seen.add(vid)
        prioritized_candidates.append(
            (tier, -score, {**video, "isPriorityChannel": True, "isPriority": True})
        )

    for video in general_videos:
        vid = video.get("videoId")
        if not vid or vid in seen:
            continue
        is_channel_match = bool(video.get("isPriorityChannel")) or is_target_channel_video(
            str(video.get("channelTitle", "")),
            str(video.get("channelId", "")),
            resolved_channel_id,
        )
        if is_channel_match:
            eligible, score, tier = score_priority_video_relevance(video, keywords, subject, cleaned_query)
            if eligible:
                seen.add(vid)
                prioritized_candidates.append(
                    (tier, -score, {**video, "isPriorityChannel": True, "isPriority": True})
                )
            continue
        seen.add(vid)
        general.append({**video, "isPriorityChannel": False, "isPriority": False})

    prioritized_candidates.sort(key=lambda entry: (entry[0], entry[1]))
    prioritized = [entry[2] for entry in prioritized_candidates]

    return (prioritized + general)[:max_total]


def map_youtube_error(status_code: int, reason: str = "", message: str = "") -> YouTubeServiceError:
    if status_code == 403 and (reason in {"quotaExceeded", "dailyLimitExceeded"} or "quota" in message.lower()):
        return YouTubeServiceError(
            429,
            "Daily YouTube search quota has been reached. Please try again later or check your Google Cloud API quota.",
        )
    if status_code in {400, 401, 403}:
        if reason == "keyInvalid" or "api key" in message.lower():
            return YouTubeServiceError(
                502,
                "The configured YOUTUBE_API_KEY is invalid or does not have YouTube Data API v3 enabled.",
            )
        return YouTubeServiceError(
            502,
            "YouTube Data API rejected the search request. Please check your YOUTUBE_API_KEY configuration.",
        )
    if status_code == 429:
        return YouTubeServiceError(429, "Too many search requests. Please wait a moment and try again.")
    return YouTubeServiceError(502, "Unable to reach YouTube Data API v3 right now. Please try again shortly.")


def _resolve_priority_channel_id(api_key: str) -> Optional[str]:
    global _cached_priority_channel_id, _last_failed_lookup_at
    if _cached_priority_channel_id:
        return _cached_priority_channel_id

    if _last_failed_lookup_at and (time.time() - _last_failed_lookup_at) < _CHANNEL_RETRY_SECONDS:
        return None

    try:
        resp = requests.get(
            YOUTUBE_CHANNELS_URL,
            params={
                "part": "id,snippet",
                "forHandle": PRIORITY_CHANNEL_HANDLE,
                "key": api_key,
            },
            timeout=5,
        )
        if resp.ok:
            items = resp.json().get("items", [])
            if items and items[0].get("id"):
                _cached_priority_channel_id = items[0]["id"]
                _last_failed_lookup_at = 0.0
                return _cached_priority_channel_id
        elif resp.status_code in {403, 429}:
            _last_failed_lookup_at = time.time()
            return None

        search_resp = requests.get(
            YOUTUBE_SEARCH_URL,
            params={
                "part": "snippet",
                "type": "channel",
                "q": PRIORITY_CHANNEL_HANDLE,
                "maxResults": 5,
                "key": api_key,
            },
            timeout=5,
        )
        if search_resp.ok:
            for item in search_resp.json().get("items", []):
                snippet = item.get("snippet", {})
                combined = f"{snippet.get('channelTitle', '')} {snippet.get('title', '')}".lower().replace(" ", "")
                channel_id = item.get("id", {}).get("channelId")
                if PRIORITY_CHANNEL_HANDLE in combined and channel_id:
                    _cached_priority_channel_id = channel_id
                    _last_failed_lookup_at = 0.0
                    return _cached_priority_channel_id

        _last_failed_lookup_at = time.time()
    except requests.RequestException:
        _last_failed_lookup_at = time.time()

    return None


def _fetch_search_items(
    api_key: str,
    query: str,
    channel_id: Optional[str] = None,
    attempt: int = 0,
) -> List[Dict]:
    params = {
        "part": "snippet",
        "type": "video",
        "maxResults": 10,
        "q": query,
        "order": "relevance",
        "videoEmbeddable": "true",
        "key": api_key,
    }
    if channel_id:
        params["channelId"] = channel_id

    try:
        resp = requests.get(YOUTUBE_SEARCH_URL, params=params, timeout=8)
    except requests.RequestException as exc:
        raise YouTubeServiceError(
            504,
            "Network error while connecting to YouTube Data API v3. Please check your connection and try again.",
        ) from exc

    if resp.status_code == 429 and attempt < 1:
        time.sleep(0.8)
        return _fetch_search_items(api_key, query, channel_id, attempt + 1)

    payload = resp.json() if resp.content else {}
    if not resp.ok:
        err = payload.get("error", {})
        errors = err.get("errors", [{}])
        reason = errors[0].get("reason", "") if errors else ""
        message = err.get("message", "")
        raise map_youtube_error(resp.status_code, reason, message)

    return payload.get("items", [])


def _map_api_items(items: List[Dict], resolved_channel_id: Optional[str]) -> List[Dict]:
    videos: List[Dict] = []
    for item in items:
        video_id = item.get("id", {}).get("videoId")
        snippet = item.get("snippet", {})
        if not video_id or not snippet:
            continue

        channel_title = html.unescape(snippet.get("channelTitle", "YouTube Creator"))
        channel_id = snippet.get("channelId", "")
        thumbs = snippet.get("thumbnails", {})
        thumb_url = (
            thumbs.get("high", {}).get("url")
            or thumbs.get("medium", {}).get("url")
            or thumbs.get("default", {}).get("url")
            or f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg"
        )

        is_priority = is_target_channel_video(channel_title, channel_id, resolved_channel_id)
        videos.append(
            {
                "videoId": video_id,
                "title": html.unescape(snippet.get("title", "Untitled Video")),
                "channelTitle": channel_title,
                "channelId": channel_id,
                "description": html.unescape(snippet.get("description", "No description available.")),
                "thumbnailUrl": thumb_url,
                "publishedAt": snippet.get("publishedAt", ""),
                "isPriorityChannel": is_priority,
                "isPriority": is_priority,
                "watchUrl": f"https://www.youtube.com/watch?v={video_id}",
            }
        )
    return videos


SUBJECT_CHANNEL_FALLBACK_QUERY = {
    "Python Programming": "python",
    "Java Programming": "java",
    "Database Management Systems (DBMS)": "dbms",
    "SQL & MySQL": "sql",
    "Machine Learning": "machine learning",
    "Operating Systems": "operating systems",
    "Data Structures & Algorithms": "data structures",
    "Web Development": "javascript",
    "Computer Networks": "computer networks",
    "C & C++ Programming": "c programming",
}

SUBJECT_CHANNEL_SECONDARY_QUERY = {
    "Database Management Systems (DBMS)": "sql",
    "Data Structures & Algorithms": "recursion",
    "Operating Systems": "scheduling",
    "Web Development": "html",
    "C & C++ Programming": "c++",
}


def build_priority_channel_query(analysis: QueryAnalysis) -> str:
    specific_terms = [kw for kw in analysis.keywords if kw.lower() not in GENERIC_MODIFIERS]
    if specific_terms:
        return " ".join(specific_terms[:4])
    return SUBJECT_CHANNEL_FALLBACK_QUERY.get(analysis.subject, analysis.optimizedQuery)


def parse_iso_duration_to_seconds(iso_duration: Optional[str]) -> Optional[int]:
    if not iso_duration or not isinstance(iso_duration, str):
        return None
    match = re.match(r"^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$", iso_duration.strip(), flags=re.IGNORECASE)
    if not match:
        return None
    hours = int(match.group(1) or 0)
    minutes = int(match.group(2) or 0)
    seconds = int(match.group(3) or 0)
    total = hours * 3600 + minutes * 60 + seconds
    return total if total > 0 else None


def format_duration_from_seconds(total_seconds: Optional[int]) -> Optional[str]:
    if total_seconds is None or total_seconds <= 0:
        return None
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    if hours > 0:
        return f"{hours}:{minutes:02d}:{seconds:02d}"
    return f"{minutes}:{seconds:02d}"


def format_view_count(raw_count: object) -> Optional[str]:
    if raw_count is None:
        return None
    try:
        count = float(raw_count)
    except (TypeError, ValueError):
        return None
    if count < 0:
        return None
    if count >= 1_000_000:
        rounded = math.floor((count / 1_000_000) * 10 + 0.5) / 10
        formatted = f"{rounded:.1f}".rstrip("0").rstrip(".")
        return f"{formatted}M views"
    if count >= 1_000:
        if count >= 100_000:
            formatted = str(math.floor(count / 1_000 + 0.5))
        else:
            rounded = math.floor((count / 1_000) * 10 + 0.5) / 10
            formatted = f"{rounded:.1f}".rstrip("0").rstrip(".")
        return f"{formatted}K views"
    return f"{math.floor(count + 0.5)} views"


def _enrich_videos_with_details(api_key: str, videos: List[Dict]) -> List[Dict]:
    ids = []
    seen = set()
    for v in videos:
        vid = v.get("videoId")
        if vid and vid not in seen:
            seen.add(vid)
            ids.append(vid)
    if not ids:
        return videos

    try:
        resp = requests.get(
            YOUTUBE_VIDEOS_URL,
            params={
                "part": "contentDetails,statistics",
                "id": ",".join(ids[:50]),
                "key": api_key,
            },
            timeout=5,
        )
        if not resp.ok:
            return videos
        payload = resp.json() if resp.content else {}
        details_by_id: Dict[str, Dict] = {}
        for item in payload.get("items", []):
            vid = item.get("id")
            if not vid:
                continue
            iso_dur = (item.get("contentDetails") or {}).get("duration")
            duration_secs = parse_iso_duration_to_seconds(iso_dur)
            duration_str = format_duration_from_seconds(duration_secs)
            raw_views = (item.get("statistics") or {}).get("viewCount")
            try:
                view_int = int(raw_views) if raw_views is not None else None
            except (TypeError, ValueError):
                view_int = None
            formatted_views = format_view_count(view_int)
            details_by_id[vid] = {
                "duration": duration_str,
                "durationSeconds": duration_secs,
                "viewCount": view_int,
                "formattedViews": formatted_views,
            }

        enriched: List[Dict] = []
        for video in videos:
            detail = details_by_id.get(video.get("videoId", ""))
            if not detail:
                enriched.append(video)
                continue
            updated = dict(video)
            for k, val in detail.items():
                if val is not None:
                    updated[k] = val
            enriched.append(updated)
        return enriched
    except Exception:
        return videos


def search_youtube_videos(analysis: QueryAnalysis) -> Dict:
    global _cached_priority_channel_id
    api_key = os.environ.get("YOUTUBE_API_KEY", "").strip()
    if not api_key or api_key == "MY_YOUTUBE_API_KEY":
        raise YouTubeServiceError(
            503,
            "YOUTUBE_API_KEY is not configured on the server. Add your YouTube Data API v3 key to environment variables.",
        )

    cache_key = f"{analysis.subject}|{analysis.optimizedQuery}".lower()
    cached_entry = _search_cache.get(cache_key)
    if cached_entry and cached_entry[0] > time.time():
        return cached_entry[1]

    resolved_channel_id = _resolve_priority_channel_id(api_key)
    channel_query = build_priority_channel_query(analysis)

    channel_items: List[Dict] = []
    try:
        if resolved_channel_id:
            channel_items = _fetch_search_items(api_key, channel_query, resolved_channel_id)
            fallback_query = SUBJECT_CHANNEL_FALLBACK_QUERY.get(analysis.subject)
            if (
                not channel_items
                and fallback_query
                and fallback_query.lower() != channel_query.lower()
            ):
                channel_items = _fetch_search_items(api_key, fallback_query, resolved_channel_id)
            secondary_query = SUBJECT_CHANNEL_SECONDARY_QUERY.get(analysis.subject)
            if (
                not channel_items
                and secondary_query
                and secondary_query.lower() != channel_query.lower()
            ):
                channel_items = _fetch_search_items(api_key, secondary_query, resolved_channel_id)
        else:
            channel_items = _fetch_search_items(api_key, f"{channel_query} {PRIORITY_CHANNEL_NAME}")
    except YouTubeServiceError:
        channel_items = []

    general_items = _fetch_search_items(api_key, analysis.optimizedQuery)

    channel_videos = _map_api_items(channel_items, resolved_channel_id)
    general_videos = _map_api_items(general_items, resolved_channel_id)

    if not _cached_priority_channel_id:
        for video in channel_videos + general_videos:
            if is_target_channel_video(video.get("channelTitle", ""), video.get("channelId", ""), resolved_channel_id):
                if video.get("channelId"):
                    _cached_priority_channel_id = video["channelId"]
                    break

    merged = merge_and_prioritize_videos(
        channel_videos,
        general_videos,
        analysis.keywords,
        max_total=10,
        subject=analysis.subject,
        cleaned_query=analysis.cleanedQuery,
        resolved_channel_id=resolved_channel_id or _cached_priority_channel_id,
    )
    enriched = _enrich_videos_with_details(api_key, merged)
    prioritized_count = sum(1 for v in enriched if v.get("isPriorityChannel"))

    result = {
        "source": "youtube_api",
        "videos": enriched,
        "totalResults": len(enriched),
        "prioritizedCount": prioritized_count,
    }
    _search_cache[cache_key] = (time.time() + _SEARCH_CACHE_TTL_SECONDS, result)
    return result
