#!/usr/bin/env python3
"""Decide whether a Friday's review still needs a scheduled run."""

import json
import os
import subprocess
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo


REPORT_REF = "refs/heads/research-reports"


def run(*args):
    return subprocess.check_output(args, text=True).strip()


def edition_for(created_at):
    local_date = datetime.fromisoformat(created_at).astimezone(ZoneInfo("Asia/Seoul")).date()
    return (local_date - timedelta(days=(local_date.weekday() - 4) % 7)).isoformat()


def completed_edition():
    if not run("git", "ls-remote", "--heads", "origin", REPORT_REF):
        return ""
    run("git", "fetch", "--no-tags", "--depth=1", "origin", REPORT_REF)
    if "review-state.json" not in run("git", "ls-tree", "--name-only", "FETCH_HEAD", "review-state.json").splitlines():
        return ""
    state = json.loads(run("git", "show", "FETCH_HEAD:review-state.json"))
    return state.get("completed_edition", "")


def existing_review(repository, edition):
    branch = f"automation/research-{edition}"
    return run(
        "gh", "pr", "list", "--repo", repository, "--base", "main", "--head", branch,
        "--state", "all", "--json", "url,isCrossRepository",
        "--jq", '[.[] | select(.isCrossRepository == false)][0].url // ""',
    )


def plan(repo, run_id, scheduled):
    created_at = run("gh", "api", f"repos/{repo}/actions/runs/{run_id}", "--jq", ".created_at")
    edition = edition_for(created_at)
    reason = ""
    if scheduled:
        if url := existing_review(repo, edition):
            reason = f"Review already exists for {edition}: {url}"
        elif completed_edition() >= edition:
            reason = f"Review already completed for {edition}."
    return edition, reason


def main():
    scheduled = os.environ["GITHUB_EVENT_NAME"] == "schedule"
    edition, reason = plan(os.environ["GITHUB_REPOSITORY"], os.environ["GITHUB_RUN_ID"], scheduled)
    with open(os.environ["GITHUB_OUTPUT"], "a") as output:
        output.write(f"edition={edition}\nneeded={str(not reason).lower()}\nscheduled={str(scheduled).lower()}\n")
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as summary:
        summary.write((reason or f"Preparing the {edition} weekly research review.") + "\n")


if __name__ == "__main__":
    main()
