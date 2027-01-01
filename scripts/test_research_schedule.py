"""Regression coverage for the normal and fallback Friday review slots."""

import importlib.util
import re
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

SPEC = importlib.util.spec_from_file_location("review_plan", Path(__file__).with_name("plan-research-review.py"))
review_plan = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(review_plan)

REPO = "example/repo"
FRIDAY = "2026-12-18"
PRIMARY = "2026-12-18T00:17:00+00:00"
FALLBACK = "2026-12-18T04:37:00+00:00"


class WeeklyReviewScheduleTests(unittest.TestCase):
    def test_all_friday_slots_share_the_year_boundary_edition(self):
        workflow = (Path(__file__).parents[1] / ".github/workflows/collect-research.yml").read_text()
        slots = re.findall(r"- cron: '([^']+)'\s+timezone: Asia/Seoul", workflow)
        self.assertIn("endsWith(github.event.schedule, ' * * 5')", workflow)
        self.assertEqual([s for s in slots if s.endswith(" * * 5")],
                         ["11 3 * * 5", "17 9 * * 5", "37 13 * * 5"])
        self.assertIn("17 9 * * 0-4,6", slots)
        for ts in ("2026-12-31T18:11:00Z", "2027-01-01T00:17:00Z", "2027-01-01T04:37:00Z",
                   "2027-01-01T16:41:00Z"):
            self.assertEqual(review_plan.edition_for(ts), "2027-01-01")

    def test_slots_and_delivery_after_midnight_use_same_edition(self):
        for timestamp in (PRIMARY, FALLBACK, "2026-12-18T17:00:00+00:00", "2026-12-24T14:00:00+00:00"):
            self.assertEqual(review_plan.edition_for(timestamp), FRIDAY)
        self.assertEqual(review_plan.edition_for("2026-12-17T14:59:00+00:00"), "2026-12-11")

    @patch.object(review_plan, "completed_edition", return_value="2026-12-11")
    @patch.object(review_plan, "existing_review", return_value="")
    @patch.object(review_plan, "run", return_value=FALLBACK)
    def test_fallback_runs_when_primary_was_missing_or_did_not_complete(self, api, lookup, marker):
        self.assertEqual(review_plan.plan(REPO, "2", scheduled=True), (FRIDAY, ""))
        lookup.assert_called_once_with(REPO, FRIDAY)
        marker.assert_called_once_with()

    @patch.object(review_plan, "completed_edition")
    @patch.object(review_plan, "existing_review", return_value="https://github.com/example/repo/pull/7")
    @patch.object(review_plan, "run", side_effect=[PRIMARY, FALLBACK])
    def test_either_slot_skips_an_existing_review_including_closed_prs(self, api, lookup, marker):
        for run_id in ("1", "2"):
            self.assertIn("pull/7", review_plan.plan(REPO, run_id, scheduled=True)[1])
        marker.assert_not_called()

    @patch.object(review_plan, "completed_edition", return_value=FRIDAY)
    @patch.object(review_plan, "existing_review", return_value="")
    @patch.object(review_plan, "run", return_value=FALLBACK)
    def test_completed_no_changes_review_skips_fallback(self, api, lookup, marker):
        self.assertIn("already completed", review_plan.plan(REPO, "2", scheduled=True)[1])

    @patch.object(review_plan, "completed_edition")
    @patch.object(review_plan, "existing_review")
    @patch.object(review_plan, "run", return_value=FALLBACK)
    def test_manual_preview_neither_reads_nor_updates_completion(self, api, lookup, marker):
        self.assertEqual(review_plan.plan(REPO, "3", scheduled=False), (FRIDAY, ""))
        lookup.assert_not_called()
        marker.assert_not_called()
        with TemporaryDirectory() as root:
            output, summary = (Path(root) / file for file in ("output", "summary"))
            env = {"GITHUB_EVENT_NAME": "workflow_dispatch", "GITHUB_REPOSITORY": REPO,
                   "GITHUB_RUN_ID": "3", "GITHUB_OUTPUT": str(output), "GITHUB_STEP_SUMMARY": str(summary)}
            with patch.dict(review_plan.os.environ, env):
                review_plan.main()
            self.assertEqual(output.read_text(), f"edition={FRIDAY}\nneeded=true\nscheduled=false\n")

    @patch.object(review_plan, "run", return_value="")
    def test_lookup_limits_matches_to_same_repo_weekly_head_in_any_state(self, gh):
        review_plan.existing_review(REPO, FRIDAY)
        args = gh.call_args.args
        self.assertIn("automation/research-2026-12-18", args)
        self.assertIn("--state", args)
        self.assertIn("all", args)
        self.assertIn("isCrossRepository == false", args[-1])

    @patch.object(review_plan, "run", side_effect=["abc refs/heads/research-reports", "", "review-state.json",
                                                 '{"completed_edition":"2026-12-18","queue":{}}'])
    def test_completed_edition_is_loaded_from_the_published_state(self, git):
        self.assertEqual(review_plan.completed_edition(), FRIDAY)
        self.assertEqual(git.call_args.args, ("git", "show", "FETCH_HEAD:review-state.json"))
