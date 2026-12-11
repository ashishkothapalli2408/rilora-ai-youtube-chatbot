import os
from datetime import datetime, timezone
from flask import Blueprint, jsonify, request

from backend.nlp_processor import (
    enhance_query_with_gemini,
    process_natural_language_query,
    validate_user_query,
)
from backend.youtube_service import (
    PRIORITY_CHANNEL_NAME,
    PRIORITY_CHANNEL_URL,
    YouTubeServiceError,
    search_youtube_videos,
)

api_bp = Blueprint("api", __name__)


@api_bp.route("/health", methods=["GET"])
def health():
    api_key = os.environ.get("YOUTUBE_API_KEY", "").strip()
    configured = bool(api_key and api_key != "MY_YOUTUBE_API_KEY")
    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    gemini_configured = bool(gemini_key and gemini_key != "MY_GEMINI_API_KEY")
    return jsonify(
        {
            "status": "ok",
            "service": "AI-Powered YouTube Video Search Chatbot",
            "organization": "RILORA DIGITAL SOLUTIONS",
            "priorityChannel": {
                "name": PRIORITY_CHANNEL_NAME,
                "url": PRIORITY_CHANNEL_URL,
            },
            "youtubeApiConfigured": configured,
            "geminiConfigured": gemini_configured,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
    )


@api_bp.route("/chat", methods=["POST"])
def chat():
    payload = request.get_json(silent=True) or {}
    raw_message = payload.get("message", "")
    previous_context = payload.get("previousContext")
    if not isinstance(previous_context, dict):
        previous_context = None

    valid, cleaned, error_msg = validate_user_query(raw_message)
    if not valid or not cleaned:
        return jsonify({"error": error_msg, "code": "INVALID_INPUT"}), 400

    try:
        base_analysis = process_natural_language_query(cleaned, previous_context)
        analysis = enhance_query_with_gemini(cleaned, base_analysis, previous_context)
        result = search_youtube_videos(analysis)

        total = result["totalResults"]
        prioritized = result["prioritizedCount"]

        if total > 0:
            priority_note = (
                f"Prioritized {prioritized} relevant {PRIORITY_CHANNEL_NAME} video(s) first."
                if prioritized > 0
                else f"No direct {PRIORITY_CHANNEL_NAME} matches found for this query, showing top relevant tutorials across YouTube."
            )
            reply = (
                f'Found {total} educational video(s) for "{analysis.optimizedQuery}" '
                f"({analysis.subject}). {priority_note}"
            )
        else:
            reply = (
                f'No educational videos matched "{cleaned}". '
                'Try broader keywords such as "Python beginners" or "DBMS normalization".'
            )

        return jsonify(
            {
                "reply": reply,
                "analysis": analysis.to_dict(),
                "source": result["source"],
                "totalResults": total,
                "prioritizedCount": prioritized,
                "videos": result["videos"],
            }
        )
    except YouTubeServiceError as exc:
        return jsonify({"error": exc.user_message, "code": "YOUTUBE_API_ERROR"}), exc.status_code
    except Exception:
        return (
            jsonify(
                {
                    "error": "An unexpected backend error occurred while searching YouTube. Please try again.",
                    "code": "INTERNAL_ERROR",
                }
            ),
            500,
        )
