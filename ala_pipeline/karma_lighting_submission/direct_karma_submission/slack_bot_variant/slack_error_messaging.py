"""Slack status card for Tractor jobs, with per-task failure replies in its thread.

Submit side (inside Houdini):
    job_info = new_job_info(...)
    ts = post_job_msg(job_info)         # before spool, so ts can go into commands
    mark_job_spooled(ts, job_info, jid) # after spool
    mark_job_submit_failed(ts, job_info, str(err))  # if building tasks or spooling raised

Farm side (from karma_create_message_content_frame.sh, when a task fails):
    python slack_error_messaging.py --job_ts TS --job_id J --task_id T \
        --task_title "Pass: bty - Frame: 1001" --pass_name bty --frame 1001 \
        --host blade01 --exit_code 1 [--interrupted] \
        [--error_msg "..."] [--error_file task.log]

    This posts the error as a reply in the card's thread, then redraws the card
    in its failed state with every failed frame listed per pass. Only failures
    are reported, so the card is a failure history rather than current task
    status: a frame that renders on a later retry stays listed.

The job details are stored in the parent message's Slack metadata, so the farm
side can redraw the card in its failed state without querying Tractor.
"""
import os
import re
import sys
import json
import time
import argparse
from pathlib import Path
from typing import Any, Optional, Union

import requests


SLACK_API = "https://slack.com/api"
METADATA_EVENT = "tractor_job"
TASK_EVENT = "tractor_task_failure"
MAX_SECTION_CHARS = 3000  # Slack rejects section blocks with longer text
MAX_ERROR_CHARS = 2500  # first cut of a log; _with_log() enforces the real limit
MAX_FRAMES_PER_PASS = 40  # keeps the card under the 3000 char block limit
MAX_ERROR_LINES = 15

# state -> (emoji, headline, italic hint)
STATES: dict[str, tuple[str, str, str]] = {
    "spooling": (":hourglass_flowing_sand:", "Job spooling", ""),
    "spooled": (":rocket:", "Job spooled", ""),
    "failed": (":x:", "Job had task failures", "(see thread)"),
    "submit_failed": (":warning:", "Submission failed", "(job was not spooled)"),
}

# How a failed frame's attempts ended -> (emoji, legend label), in the order shown
# on the card. Only failures are reported, so the card is a failure history: a
# frame that later renders on retry is not cleared.
FAILURE_STATUSES: dict[str, tuple[str, str]] = {
    "failed": (":x:", "failed, had retries left"),
    "halted": (":no_entry:", "failed every retry"),
    "interrupted": (":octagonal_sign:", "interrupted"),
}
FAILURE_HISTORY_NOTE = "a later retry may have rendered these; check Tractor for current status"

# Config lives in the project library, relative to the tk project root
# (e.g. /mnt/ala/mav/2026/jobs/s126/library/slackbot_auth/slack_submission_config.json).
CONFIG_RELATIVE_PATH = Path("library") / "slackbot_auth" / "slack_submission_config.json"
DEFAULT_CONFIG_PATH = Path("<tk project root>") / CONFIG_RELATIVE_PATH  # for display only

_config_path: Optional[Path] = None  # None -> resolve through tk on first use
_config: Optional[dict[str, str]] = None

# Live Tractor engine config folder. houdini_pipeline's package.py sets
# $TRACTOR_CONFIG to this; the default covers running outside that rez env.
DEFAULT_TRACTOR_CONFIG = "/mnt/ala/software/int_packages/tractor_config/current"
# Render commands don't set -retryrc, so failed tasks are retried this many times.
RETRY_SETTING = "CmdAutoRetryAttempts"


# -------------------------------- Tractor config ------------------------------

def _tractor_config_file() -> Path:
    """Return the live tractor.config file.

    Returns:
        tractor.config in the $TRACTOR_CONFIG folder (set by package.py).
    """
    return Path(os.environ.get("TRACTOR_CONFIG") or DEFAULT_TRACTOR_CONFIG) / "tractor.config"


def get_max_retries() -> int:
    """Read how many times Tractor automatically retries a failed task.

    tractor.config is JSON with # comments, which json can't parse, so the
    setting is read from its first uncommented line.

    Returns:
        The CmdAutoRetryAttempts value, or 0 if the config can't be read.
    """
    try:
        text = _tractor_config_file().read_text(errors="replace")
    except OSError as err:
        print(f"[slack] Can't read tractor.config: {err}", file=sys.stderr)
        return 0
    match = re.search(rf'^\s*"{RETRY_SETTING}"\s*:\s*(\d+)', text, re.MULTILINE)
    return int(match.group(1)) if match else 0


# ---------------------------------- Slack API ---------------------------------

def set_config_path(path: Union[str, os.PathLike[str]]) -> None:
    """Point the module at a different config file containing "API_TOKEN" and "CHANNEL_ID".

    Clears the cached config so the next request reads the new file.

    Args:
        path: Path to the JSON config file.
    """
    global _config_path, _config
    _config_path = Path(path).expanduser().resolve()
    _config = None


def _default_config_path() -> Path:
    """Return the Slack config path under the current project's tk root.

    Returns:
        <tk.project_path>/library/slackbot_auth/slack_submission_config.json

    Raises:
        RuntimeError: If toolkit can't be resolved for the current project.
    """
    import shotgun_utils  # imported lazily so the module imports without sgtk

    tk = shotgun_utils.get_tk()
    if tk is None:
        raise RuntimeError("Can't resolve the Slack config path: no tk for this project "
                           "(is SHOTGUN_PROJECT set?)")
    return Path(tk.project_path) / CONFIG_RELATIVE_PATH


def get_config_path() -> Path:
    """Return the Slack config file in use, resolving the default through tk if none was set.

    The submit side passes this to the farm tasks, so they read the same file
    without needing toolkit.

    Returns:
        Path to the JSON config file (it may not exist).

    Raises:
        RuntimeError: If no path was set and toolkit can't be resolved.
    """
    global _config_path
    if _config_path is None:
        _config_path = _default_config_path()
    return _config_path


def _get_config() -> dict[str, str]:
    """Return the Slack config, reading it from the config path on first use.

    The file is read lazily, so importing this module never touches it.

    Returns:
        The parsed config, with "API_TOKEN" and "CHANNEL_ID" keys.
    """
    global _config
    if _config is None:
        _config = json.loads(get_config_path().read_text())
    return _config


def _channel_id() -> str:
    """Return the Slack channel ID from the config (key "CHANNEL_ID").

    Returns:
        Channel ID the job cards are posted to.
    """
    return _get_config()["CHANNEL_ID"]


def _get_headers() -> dict[str, str]:
    """Return the Slack auth headers built from the bot token (key "API_TOKEN").

    Returns:
        Headers for Slack Web API requests.
    """
    return {
        "Authorization": f"Bearer {_get_config()['API_TOKEN']}",
        "Content-Type": "application/json; charset=utf-8",
    }


def _check(method: str, response: dict[str, Any]) -> dict[str, Any]:
    """Log a failed Slack API call to stderr and pass the response through.

    Args:
        method: Slack API method name, used in the log line.
        response: Parsed JSON response from Slack.

    Returns:
        The same response, unchanged.
    """
    if not response.get("ok"):
        print(f"[slack] {method} failed: {response.get('error')}", file=sys.stderr)
    return response


def _post(method: str, payload: dict[str, Any]) -> dict[str, Any]:
    """Call a Slack Web API write method with a JSON body.

    Args:
        method: Slack API method, e.g. "chat.postMessage".
        payload: JSON body for the request.

    Returns:
        Parsed JSON response. Failures are logged, not raised.
    """
    response = requests.post(
        f"{SLACK_API}/{method}", headers=_get_headers(), json=payload, timeout=15
    ).json()
    return _check(method, response)


def _get(method: str, params: dict[str, Any]) -> dict[str, Any]:
    """Call a Slack Web API read method with query parameters.

    Read methods (e.g. conversations.replies) don't accept JSON bodies.

    Args:
        method: Slack API method, e.g. "conversations.replies".
        params: Query string parameters.

    Returns:
        Parsed JSON response. Failures are logged, not raised.
    """
    response = requests.get(
        f"{SLACK_API}/{method}", headers=_get_headers(), params=params, timeout=15
    ).json()
    return _check(method, response)


# ---------------------------------- Rendering ---------------------------------

def _escape(text: str) -> str:
    """Escape the characters Slack mrkdwn treats as control characters.

    Args:
        text: Raw text, e.g. a job title or log output.

    Returns:
        Text with &, < and > escaped.
    """
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def _fit_log(log: str, room: int) -> str:
    """Escape a log for a code block, dropping its start until it fits.

    The length is checked after escaping, because escaping makes text longer
    (& becomes &amp;). Whole lines are dropped first; if one line is still
    too long, its start is cut. Raw text is cut, so no escape is split.

    Args:
        log: Raw log or error text.
        room: Maximum length of the result.

    Returns:
        The escaped log, prefixed with "…" if anything was cut. Empty if
        there's no room for any of it.
    """
    text = log.replace("```", "'''")
    if len(_escape(text)) <= room:
        return _escape(text)
    room -= 2  # for "…\n"
    if room <= 0:
        return ""
    lines = text.splitlines()
    while len(lines) > 1 and len(_escape("\n".join(lines))) > room:
        lines.pop(0)
    text = "\n".join(lines)
    if len(_escape(text)) > room:
        # Keep raw characters from the end while their escaped length still fits.
        size, start = 0, len(text)
        while start > 0 and size + len(_escape(text[start - 1])) <= room:
            start -= 1
            size += len(_escape(text[start]))
        text = text[start:]
    return "…\n" + _escape(text)


def _with_log(text: str, log: str, label: str = "",
              limit: int = MAX_SECTION_CHARS) -> str:
    """Append a log as a code block, keeping the whole text within Slack's limit.

    Args:
        text: Escaped text that comes before the log.
        log: Raw log or error text; trimmed from the start to fit.
        label: Optional line before the code block, e.g. "Error:".
        limit: Maximum length of the result.

    Returns:
        The text with the log appended, or the text alone (cut to the limit)
        if there's no log or no room for it.
    """
    head = text + (f"\n{label}" if label else "") + "\n```"
    body = _fit_log(log, limit - len(head) - 3) if log else ""
    if not body:
        return text[:limit]
    return f"{head}{body}```"


def _dashboard_url(job_id: int, task_id: Optional[int] = None) -> str:
    """Build a Tractor dashboard link for a job, or for one of its tasks.

    Uses $TRACTOR_ENGINE as the host, falling back to "tractor-engine".

    Args:
        job_id: Tractor job ID.
        task_id: Optional task ID to focus in the dashboard.

    Returns:
        Dashboard URL.
    """
    engine = os.environ.get("TRACTOR_ENGINE", "tractor-engine")
    url = f"http://{engine}/tractor/dashboard/#jid={job_id}"
    if task_id is not None:
        url += f"&tid={task_id}"
    return url


def new_job_info(title: str, owner: str, tier: str, requested: str) -> dict[str, Any]:
    """Create the job details shown on the card and stored in its metadata.

    Args:
        title: Tractor job title.
        owner: Job owner, shown as @owner when the job fails.
        tier: Tractor tier, e.g. "rush" or "default".
        requested: Text summary.

    Returns:
        Job info in the "spooling" state, with no job ID yet, and Tractor's
        automatic retry count from tractor_config.
    """
    return {
        "title": title,
        "owner": owner,
        "tier": tier,
        "requested": requested,
        "spooled_at": int(time.time()),
        "job_id": 0,
        "state": "spooling",
        "max_retries": get_max_retries(),
    }


def _is_halted(failure: dict[str, Any], max_retries: int) -> bool:
    """Check whether a task has failed every automatic retry.

    Interrupted tasks aren't retried automatically, so they never count.

    Args:
        failure: Failure payload from _fetch_thread(), with an "attempts" count.
        max_retries: Tractor's automatic retry count for the job.

    Returns:
        True if the task failed its first run and every retry after it.
    """
    return not failure.get("interrupted") and int(failure.get("attempts") or 0) > max_retries


def _failure_status(failure: dict[str, Any], max_retries: int) -> str:
    """Classify a failed task for the card.

    Args:
        failure: Failure payload from _fetch_thread().
        max_retries: Tractor's automatic retry count for the job.

    Returns:
        A FAILURE_STATUSES key: "interrupted", "halted" (failed every
        automatic retry) or "failed" (had retries left when it failed; a
        later retry may have succeeded).
    """
    if failure.get("interrupted"):
        return "interrupted"
    return "halted" if _is_halted(failure, max_retries) else "failed"


def _frame_key(frame: Any) -> tuple[float, str]:
    """Sort key that orders frames numerically, with non-numeric ones last.

    Args:
        frame: Frame number, usually a string from the reply metadata.

    Returns:
        (number, "") for numeric frames, (inf, text) otherwise.
    """
    try:
        return float(frame), ""
    except (TypeError, ValueError):
        return float("inf"), str(frame)


def _frame_label(failure: dict[str, Any]) -> str:
    """Label a failed frame for the card, with its failure count if above one.

    Args:
        failure: Failure payload from _fetch_thread().

    Returns:
        Escaped label, e.g. "1001" or "1001 x2" (task ID if there's no frame).
    """
    label = _escape(str(failure.get("frame") or f"T{failure.get('task_id')}"))
    attempts = int(failure.get("attempts") or 0)
    return f"{label} x{attempts}" if attempts > 1 else label


def _failure_lines(failures: dict[str, dict[str, Any]], max_retries: int) -> list[str]:
    """List the job's failure history per pass for the card.

    This is a record of failures, not current task status: a frame that
    renders on a later retry stays listed.

    Args:
        failures: Failure payloads keyed by task ID, from _fetch_thread().
        max_retries: Tractor's automatic retry count for the job.

    Returns:
        Card lines: a "Failure history:" header with a legend for the status
        emojis in use, a note that retries may have recovered, then one line
        per pass. Empty if nothing has failed.
    """
    if not failures:
        return []
    items = list(failures.values())
    in_use = {_failure_status(f, max_retries) for f in items}
    legend = " · ".join(f"{emoji} {label}"
                        for status, (emoji, label) in FAILURE_STATUSES.items()
                        if status in in_use)
    return [f"*Failure history:* _{legend}_",
            f"_({FAILURE_HISTORY_NOTE})_",
            *_pass_lines(items, max_retries)]


def _pass_lines(failures: list[dict[str, Any]], max_retries: int) -> list[str]:
    """Format failed frames as one card line per pass, grouped by status.

    Frames that failed more than once show their failure count, e.g. "1001 x2".
    Each pass shows at most MAX_FRAMES_PER_PASS frames so the card stays under
    Slack's 3000 character block limit.

    Args:
        failures: Failure payloads from _fetch_thread().
        max_retries: Tractor's automatic retry count for the job.

    Returns:
        One line per pass, e.g. "• *bty* (3): :x: 1001 x2, 1002 · :no_entry: 1014 x3".
    """
    by_pass: dict[str, list[dict[str, Any]]] = {}
    for failure in failures:
        by_pass.setdefault(str(failure.get("pass") or "other"), []).append(failure)

    lines = []
    for pass_name in sorted(by_pass):
        items = sorted(by_pass[pass_name], key=lambda f: _frame_key(f.get("frame")))
        shown = items[:MAX_FRAMES_PER_PASS]
        groups = []
        for status, (emoji, _label) in FAILURE_STATUSES.items():
            frames = [_frame_label(f) for f in shown
                      if _failure_status(f, max_retries) == status]
            if frames:
                groups.append(f"{emoji} {', '.join(frames)}")
        if len(items) > MAX_FRAMES_PER_PASS:
            groups.append(f"…+{len(items) - MAX_FRAMES_PER_PASS} more")
        lines.append(f"• *{_escape(pass_name)}* ({len(items)}): {' · '.join(groups)}")
    return lines


def _create_message_content(job: dict[str, Any], 
            failures: Optional[dict[str, dict[str, Any]]] = None) -> tuple[str, list[dict[str, Any]]]:
    """Build the card's message content for the job's current state.

    In the failed state the card also lists the failed frames and ends with
    @owner.

    Args:
        job: Job info from new_job_info() or the card's metadata.
        failures: Failure payloads keyed by task ID, if any.

    Returns:
        (fallback, blocks): plain text for notifications, and the Block Kit
        blocks that are displayed.
    """
    emoji, headline, hint = STATES[job["state"]]
    job_id = int(job.get("job_id") or 0)
    title = _escape(job["title"])

    header = f"{emoji} *{headline}*" + (f" _{hint}_" if hint else "")
    title_line = f"<{_dashboard_url(job_id)}|{title}>" if job_id else f"*{title}*"
    max_retries = int(job.get("max_retries") or 0)

    text = "\n".join([
        header,
        title_line,
        f"Requested: {_escape(job['requested'])}",
        *_failure_lines(failures or {}, max_retries),
    ])

    if job["state"] == "failed":
        text += f"\n@{_escape(job['owner'])}"

    text = _with_log(text, str(job.get("error") or ""), "Error:")
    return f"{headline}: {job['title']}", _section(text)


def _section(text: str) -> list[dict[str, Any]]:
    """Wrap mrkdwn text as Block Kit blocks with a single section.

    Args:
        text: mrkdwn text, at most MAX_SECTION_CHARS long.

    Returns:
        Blocks for a Slack message.
    """
    return [{"type": "section", "text": {"type": "mrkdwn", "text": text}}]


def _metadata(job: dict[str, Any]) -> dict[str, Any]:
    """Wrap job info as Slack message metadata attached to the card.

    Storing it on the card lets the farm side redraw the card later without
    querying Tractor or Houdini.

    Args:
        job: Job info.

    Returns:
        Slack metadata object.
    """
    return {"event_type": METADATA_EVENT, "event_payload": job}


# ------------------------------- Submit side API ------------------------------

def post_job_msg(job: dict[str, Any]) -> str:
    """Post the job card to the channel.

    Call this before spooling so the returned ts can be passed to each frame
    task, which needs it to reply in the card's thread.

    Args:
        job: Job info from new_job_info().

    Returns:
        The card's message ts, or "" if posting failed.
    """
    fallback, blocks = _create_message_content(job)
    response = _post("chat.postMessage", {
        "channel": _channel_id(),
        "text": fallback,
        "blocks": blocks,
        "metadata": _metadata(job),
        "unfurl_links": False,
        "unfurl_media": False,
    })
    return response.get("ts", "")


def mark_job_spooled(job_ts: str, job: dict[str, Any], job_id: int) -> None:
    """Update the card once Tractor has accepted the job.

    Adds the job ID (which turns the title into a dashboard link) and switches
    the card to the "spooled" state. Does nothing if the card was never posted.

    Args:
        job_ts: The card's message ts from post_job_msg().
        job: Job info; updated in place.
        job_id: Job ID returned by job.spool().
    """
    if not job_ts:
        return
    job["job_id"] = int(job_id)
    job["state"] = "spooled"
    _update_card(job_ts, job)


def mark_job_submit_failed(job_ts: str, job: dict[str, Any], error: str = "") -> None:
    """Update the card when the job couldn't be submitted.

    Call this when building the tasks or spooling raises after post_job_msg(),
    so the card doesn't stay on "Job spooling". Does nothing if the card was
    never posted.

    Args:
        job_ts: The card's message ts from post_job_msg().
        job: Job info; updated in place.
        error: The error that stopped the submission; only the tail is shown.
    """
    if not job_ts:
        return
    job["state"] = "submit_failed"
    job["error"] = _tail(error, limit=500, max_lines=5)
    if not _update_card(job_ts, job).get("ok") and job["error"]:
        # Fall back to the card without the error, so it still leaves "Job spooling".
        job["error"] = ""
        _update_card(job_ts, job)


def _update_card(job_ts: str, job: dict[str, Any],
                 failures: Optional[dict[str, dict[str, Any]]] = None) -> dict[str, Any]:
    """Redraw the card and store the job info back in its metadata.

    Args:
        job_ts: The card's message ts.
        job: Job info to render and store.
        failures: Failure payloads keyed by task ID, if any.

    Returns:
        Slack's response.
    """
    fallback, blocks = _create_message_content(job, failures)
    return _post("chat.update", {
        "channel": _channel_id(),
        "ts": job_ts,
        "text": fallback,
        "blocks": blocks,
        "metadata": _metadata(job),
    })


# -------------------------------- Farm side API -------------------------------

def _fetch_thread(job_ts: str) -> tuple[Optional[dict[str, Any]], dict[str, dict[str, Any]]]:
    """Read the card's job info and every failure reply in its thread.

    Failures are rebuilt from the replies rather than stored on the card, so tasks
    failing at the same moment on different blades cannot overwrite each other.
    A retried task that fails again keeps only its latest reply, with
    "attempts" set to how many of its replies were failures (not interruptions).

    Args:
        job_ts: The card's message ts.

    Returns:
        (job, failures): the card's job info (None if the card or its metadata
        is missing), and failure payloads keyed by task ID.
    """
    job: Optional[dict[str, Any]] = None
    failures: dict[str, dict[str, Any]] = {}
    attempts: dict[str, int] = {}
    cursor = ""
    while True:
        params: dict[str, Any] = {
            "channel": _channel_id(),
            "ts": job_ts,
            "limit": 200,
            "include_all_metadata": "true",
        }
        if cursor:
            params["cursor"] = cursor
        response = _get("conversations.replies", params)

        for message in response.get("messages") or []:
            metadata = message.get("metadata") or {}
            payload = metadata.get("event_payload") or {}
            if message.get("ts") == job_ts:
                if metadata.get("event_type") == METADATA_EVENT:
                    job = payload
            elif metadata.get("event_type") == TASK_EVENT:
                task_id = str(payload.get("task_id"))
                failures[task_id] = payload
                if not payload.get("interrupted"):
                    attempts[task_id] = attempts.get(task_id, 0) + 1

        cursor = (response.get("response_metadata") or {}).get("next_cursor") or ""
        if not cursor or not response.get("ok"):
            break

    for task_id, failure in failures.items():
        failure["attempts"] = attempts.get(task_id, 0)
    return job, failures


def _refresh_card(job_ts: str, job_id: int) -> None:
    """Redraw the card in its failed state with every failure in the thread.

    After each redraw, waits 2 s and reads the thread again. If more failures
    have arrived (e.g. from other blades), it redraws again, up to 3 times, so
    the last update includes them.

    Args:
        job_ts: The card's message ts.
        job_id: Tractor job ID, used if the card doesn't have one yet.
    """
    shown: Optional[list[tuple[str, bool, int]]] = None
    for _ in range(3):
        job, failures = _fetch_thread(job_ts)
        if job is None:
            return
        snapshot = sorted((tid, bool(f.get("interrupted")), int(f.get("attempts") or 0))
                          for tid, f in failures.items())
        if snapshot == shown:
            return
        job["job_id"] = job.get("job_id") or job_id
        if "max_retries" not in job:  # card posted before max_retries was stored
            job["max_retries"] = get_max_retries()
        job["state"] = "failed"
        _update_card(job_ts, job, failures)
        shown = snapshot
        time.sleep(2)


def _tail(text: str, limit: int = MAX_ERROR_CHARS,
          max_lines: int = MAX_ERROR_LINES) -> str:
    """Keep only the end of a log so it fits in a Slack reply.

    Args:
        text: Log or error text.
        limit: Maximum characters to keep.
        max_lines: Maximum lines to keep.

    Returns:
        The last lines of the text, starting on a whole line, prefixed with "…"
        if anything was cut.
    """
    lines = text.strip().splitlines()
    truncated = len(lines) > max_lines
    text = "\n".join(lines[-max_lines:])

    if len(text) > limit:
        text = text[-limit:]
        newline = text.find("\n")
        if newline != -1:
            text = text[newline + 1:]
        truncated = True

    return ("…\n" + text) if truncated else text


def report_task_failure(job_ts: str, job_id: int, task_id: int, task_title: str,
                        host: str, exit_code: int, error: str,
                        interrupted: bool = False, pass_name: str = "",
                        frame: str = "") -> None:
    """Post a task's error in the card's thread and update the card.

    The reply carries the task's pass and frame in its metadata so the card can
    list every failed frame per pass.

    Args:
        job_ts: The card's message ts (the thread to reply in).
        job_id: Tractor job ID.
        task_id: Tractor task ID.
        task_title: Task title, e.g. "Pass: bty - Frame: 1001".
        host: Blade the task ran on.
        exit_code: The task's exit code.
        error: Error message and/or log output; only the tail is posted.
        interrupted: True if Tractor killed the task (INT/TERM), which changes
            the reply to "interrupted" with a 🛑.
        pass_name: Render pass, used to group failures on the card.
        frame: Frame number, listed on the card.
    """
    task_link = f"<{_dashboard_url(job_id, task_id)}|T{task_id}>"
    emoji, verb = (":octagonal_sign:", "interrupted") if interrupted else (":x:", "failed")
    summary = (
        f"{emoji} {task_link} *{_escape(task_title)}* {verb} on "
        f"`{_escape(host)}` (exit {exit_code})"
    )
    reply = {
        "channel": _channel_id(),
        "thread_ts": job_ts,
        "text": f"Task {verb}: {task_title}",
        "metadata": {
            "event_type": TASK_EVENT,
            "event_payload": {
                "task_id": task_id,
                "pass": pass_name,
                "frame": frame,
                "interrupted": interrupted,
                "exit_code": exit_code,
            },
        },
        "unfurl_links": False,
        "unfurl_media": False,
    }
    text = _with_log(summary, _tail(error))
    response = _post("chat.postMessage", {**reply, "blocks": _section(text)})
    if not response.get("ok") and text != summary[:MAX_SECTION_CHARS]:
        # Slack rejected the reply; post just the summary so the failure is still
        # recorded in the thread (the card is rebuilt from these replies).
        _post("chat.postMessage", {**reply, "blocks": _section(summary[:MAX_SECTION_CHARS])})

    _refresh_card(job_ts, job_id)


def main() -> None:
    """Command-line entry point used by karma_create_message_content_frame.sh on task failure.

    Combines --error_msg with the tail of --error_file (if given), then calls
    report_task_failure(). See the module docstring for the arguments.
    """
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("-j", "--job_ts", required=True)
    parser.add_argument("-J", "--job_id", required=True, type=int)
    parser.add_argument("-t", "--task_id", required=True, type=int)
    parser.add_argument("-T", "--task_title", default="")
    parser.add_argument("-p", "--pass_name", default="")
    parser.add_argument("-F", "--frame", default="")
    parser.add_argument("-H", "--host", default="unknown host")
    parser.add_argument("-c", "--exit_code", type=int, default=1)
    parser.add_argument("-e", "--error_msg", default="")
    parser.add_argument("-f", "--error_file", default="")
    parser.add_argument("-i", "--interrupted", action="store_true",
                        help="Task was killed/interrupted by Tractor (INT/TERM)")
    parser.add_argument("-C", "--config", default="",
                        help=f"Slack config JSON with API_TOKEN and CHANNEL_ID (default: {DEFAULT_CONFIG_PATH})")
    args = parser.parse_args()
    
    if args.config:
        set_config_path(args.config)

    error = args.error_msg
    if args.error_file and os.path.isfile(args.error_file):
        log_text = Path(args.error_file).read_text(errors="replace")
        error = "\n".join(part for part in (error, _tail(log_text)) if part)

    report_task_failure(
        job_ts=args.job_ts,
        job_id=args.job_id,
        task_id=args.task_id,
        task_title=args.task_title or f"Task {args.task_id}",
        host=args.host,
        exit_code=args.exit_code,
        error=error,
        interrupted=args.interrupted,
        pass_name=args.pass_name,
        frame=args.frame,
    )


if __name__ == "__main__":
    main()
