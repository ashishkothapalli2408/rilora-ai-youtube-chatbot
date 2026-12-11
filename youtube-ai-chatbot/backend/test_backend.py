import unittest
from backend.nlp_processor import (
    validate_user_query,
    process_natural_language_query,
)
from backend.youtube_service import (
    merge_and_prioritize_videos,
    map_youtube_error,
    build_priority_channel_query,
    parse_iso_duration_to_seconds,
    format_duration_from_seconds,
    format_view_count,
)


class TestNLPAndYouTubeService(unittest.TestCase):
    def test_validate_user_query(self):
        self.assertFalse(validate_user_query("")[0])
        self.assertFalse(validate_user_query("   ")[0])
        self.assertFalse(validate_user_query("???")[0])
        valid, cleaned, _ = validate_user_query("  Show me DBMS normalization classes  ")
        self.assertTrue(valid)
        self.assertEqual(cleaned, "Show me DBMS normalization classes")

    def test_process_natural_language_query(self):
        analysis = process_natural_language_query("Find Python programming tutorials for beginners")
        self.assertEqual(analysis.subject, "Python Programming")
        self.assertEqual(analysis.learningLevel, "beginner")
        self.assertIn("python", analysis.keywords)
        self.assertEqual(analysis.optimizedQuery, "python programming beginner tutorial")

        dup_level = process_natural_language_query("Beginner Python tutorials for beginners")
        self.assertEqual(dup_level.optimizedQuery, "beginner python tutorial")

    def test_merge_and_prioritize_videos(self):
        channel_videos = [
            {
                "videoId": "v1",
                "title": "DBMS Normalization 1NF 2NF 3NF",
                "description": "Normalization tutorial",
                "channelTitle": "CHAITHUTECHS247",
                "isPriorityChannel": True,
            },
            {
                "videoId": "v_unrelated",
                "title": "College Fest Highlights",
                "description": "Campus event",
                "channelTitle": "CHAITHUTECHS247",
                "isPriorityChannel": True,
            },
        ]
        general_videos = [
            {
                "videoId": "v1",
                "title": "DBMS Normalization 1NF 2NF 3NF",
                "description": "Normalization tutorial",
                "channelTitle": "CHAITHUTECHS247",
                "isPriorityChannel": True,
            },
            {
                "videoId": "v2",
                "title": "DBMS Complete Course",
                "description": "Database systems",
                "channelTitle": "Gate Smashers",
                "isPriorityChannel": False,
            },
        ]

        merged = merge_and_prioritize_videos(
            channel_videos,
            general_videos,
            ["dbms", "normalization"],
            subject="Database Management Systems (DBMS)",
            cleaned_query="DBMS normalization",
        )
        self.assertEqual([v["videoId"] for v in merged], ["v1", "v2"])

    def test_strict_subject_filtering_and_fundamentals_ranking(self):
        python_candidates = [
            {
                "videoId": "jdbc_java",
                "title": "JDBC Programming for Beginners | Java Database Connectivity",
                "description": "Learn JDBC and Java programming; subscribe for Python tutorials.",
                "channelTitle": "CHAITHUTECHS247",
                "isPriorityChannel": True,
            },
            {
                "videoId": "py_core",
                "title": "Python Programming for Beginners | Loops & Functions",
                "description": "Core Python tutorial.",
                "channelTitle": "CHAITHUTECHS247",
                "isPriorityChannel": True,
            },
        ]
        py_merged = merge_and_prioritize_videos(
            python_candidates,
            [],
            ["python", "programming", "beginner"],
            subject="Python Programming",
            cleaned_query="Python programming tutorials for beginners",
        )
        self.assertEqual([v["videoId"] for v in py_merged], ["py_core"])

        java_candidates = [
            {
                "videoId": "jsp_vid",
                "title": "JSP Tutorial with Code Execution in Apache NetBeans",
                "description": "Build dynamic web apps with JSP (Java Server Pages).",
                "channelTitle": "CHAITHUTECHS247",
                "isPriorityChannel": True,
            },
            {
                "videoId": "java_core",
                "title": "Java Programming Fundamentals | OOP & Classes",
                "description": "Core Java programming for beginners.",
                "channelTitle": "CHAITHUTECHS247",
                "isPriorityChannel": True,
            },
        ]
        java_merged = merge_and_prioritize_videos(
            java_candidates,
            [],
            ["java"],
            subject="Java Programming",
            cleaned_query="Learn Java",
        )
        self.assertEqual([v["videoId"] for v in java_merged], ["java_core"])

    def test_two_tier_priority_ranking_and_general_promotion(self):
        channel_candidates = [
            {
                "videoId": "py_leetcode",
                "title": "Two Sum LeetCode Solution in Python",
                "description": "Coding interview problem in Python.",
                "channelTitle": "CHAITHUTECHS247",
                "channelId": "UC_CHAITHU",
                "isPriorityChannel": True,
            },
            {
                "videoId": "py_oop",
                "title": "Object Oriented Programming in Python",
                "description": "Learn OOP classes in Python.",
                "channelTitle": "CHAITHUTECHS247",
                "channelId": "UC_CHAITHU",
                "isPriorityChannel": True,
            },
        ]
        general_candidates = [
            {
                "videoId": "gen_py",
                "title": "Python Full Course for Beginners",
                "description": "Python course.",
                "channelTitle": "Programming with Mosh",
                "channelId": "UC_MOSH",
                "isPriorityChannel": False,
            },
            {
                "videoId": "py_rec_general",
                "title": "Recursion in Python Explained",
                "description": "Core recursion tutorial in Python.",
                "channelTitle": "ChaithuTechs247",
                "channelId": "UC_CHAITHU",
                "isPriorityChannel": False,
            },
        ]
        merged = merge_and_prioritize_videos(
            channel_candidates,
            general_candidates,
            ["python"],
            subject="Python Programming",
            cleaned_query="Learn Python",
            resolved_channel_id="UC_CHAITHU",
        )
        self.assertEqual(len(merged), 4)
        self.assertIn(merged[0]["videoId"], {"py_oop", "py_rec_general"})
        self.assertIn(merged[1]["videoId"], {"py_oop", "py_rec_general"})
        self.assertEqual(merged[2]["videoId"], "py_leetcode")
        self.assertTrue(merged[2]["isPriority"])
        self.assertEqual(merged[3]["videoId"], "gen_py")
        self.assertFalse(merged[3]["isPriority"])

    def test_build_priority_channel_query(self):
        self.assertEqual(build_priority_channel_query(process_natural_language_query("Learn Python")), "python")
        self.assertEqual(build_priority_channel_query(process_natural_language_query("DBMS tutorials")), "dbms")

    def test_spell_correction_acronym_expansion_and_followup_context(self):
        typo = process_natural_language_query("pythn tutorails for beginers")
        self.assertEqual(typo.subject, "Python Programming")
        self.assertEqual(typo.learningLevel, "beginner")
        self.assertIn("python", typo.keywords)

        os_query = process_natural_language_query("OS CPU scheduling")
        self.assertEqual(os_query.subject, "Operating Systems")
        self.assertIn("operating", os_query.optimizedQuery)
        self.assertIn("systems", os_query.optimizedQuery)

        initial = process_natural_language_query("DBMS normalization")
        follow_up = process_natural_language_query(
            "only beginner tutorials",
            {
                "subject": initial.subject,
                "subtopic": initial.subtopic,
                "learningLevel": initial.learningLevel,
                "optimizedQuery": initial.optimizedQuery,
                "keywords": initial.keywords,
            },
        )
        self.assertEqual(follow_up.subject, "Database Management Systems (DBMS)")
        self.assertEqual(follow_up.learningLevel, "beginner")
        self.assertIn("dbms", follow_up.optimizedQuery)

    def test_duration_and_view_count_formatting(self):
        self.assertEqual(parse_iso_duration_to_seconds("PT14M7S"), 847)
        self.assertEqual(format_duration_from_seconds(847), "14:07")
        self.assertEqual(parse_iso_duration_to_seconds("PT1H05M09S"), 3909)
        self.assertEqual(format_duration_from_seconds(3909), "1:05:09")
        self.assertEqual(format_view_count(124320), "124K views")
        self.assertEqual(format_view_count(1250000), "1.3M views")
        self.assertEqual(format_view_count(850), "850 views")

    def test_map_youtube_error(self):
        quota_err = map_youtube_error(403, "quotaExceeded", "Quota exceeded")
        self.assertEqual(quota_err.status_code, 429)


if __name__ == "__main__":
    unittest.main()
