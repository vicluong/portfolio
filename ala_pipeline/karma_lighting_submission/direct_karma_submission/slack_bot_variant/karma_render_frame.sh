#!/usr/bin/env bash
#
# Renders one Karma frame as a Tractor task.
#
# Exports the LOP node's stage at FRAME to a local USD with
# create_usd_stage.py, renders it with husk and moves the result to
# OUTPUT_EXR. Does nothing if OUTPUT_EXR already exists. See usage() for the
# arguments.

set -Eeuo pipefail

# -----------------------------------------------------------------------------
# Logging / errors
# -----------------------------------------------------------------------------

#######################################
# Prints a message with the [karma-helper] prefix.
# Arguments:
#   The message to print.
# Outputs:
#   Writes the message to stdout.
#######################################
log() {
    printf '[karma-helper] %s\n' "$*"
}

#######################################
# Logs an error and exits.
# Arguments:
#   The error message.
# Outputs:
#   Writes the error to stdout.
# Returns:
#   Exits with status 1.
#######################################
die() {
    FAIL_REASON="$*"
    log "ERROR: $*"
    exit 1
}

#######################################
# Prints usage and exits.
# Outputs:
#   Writes usage to stderr.
# Returns:
#   Exits with status 2.
#######################################
usage() {
    cat >&2 <<EOF
Usage:
    $(basename "$0") HIP_FILE LOP_NODE OUTPUT_EXR FRAME JID TID SLOTS [SLACK_TS [SLACK_CONFIG]]

Arguments:
    HIP_FILE     Houdini scene file
    LOP_NODE     LOP node to export, e.g. /obj/lopnet1/env
    OUTPUT_EXR   Final render output
    FRAME        Frame to render
    JID          Tractor Job ID  (%j)
    TID          Tractor Task ID (%t)
    SLOTS        Tractor slots   (%n)
    SLACK_TS     Optional Slack job message ts; failures are posted in its thread
    SLACK_CONFIG Optional Slack config JSON (API_TOKEN, CHANNEL_ID); defaults to
                 the project's config, which needs toolkit on the blade

Example Tractor invocation:

    $(basename "$0") \
        /path/to/scene.hip \
        /obj/lopnet1/env \
        /path/to/output.exr \
        1001 \
        %j \
        %t \
        %n
EOF

    exit 2
}

# -----------------------------------------------------------------------------
# Arguments
# -----------------------------------------------------------------------------

[[ $# -ge 7 && $# -le 9 ]] || usage

HIP_FILE="$1"
LOP_NODE="$2"
OUTPUT="$3"
FRAME="$4"
JID="$5"
TID="$6"
SLOTS="$7"
SLACK_TS="${8:-}"
SLACK_CONFIG="${9:-}"

SCRIPT_DIR="${REZ_HOUDINI_PIPELINE_ROOT:-}/python/houdini_pipeline/direct_karma_submission"

FAIL_REASON=""
WORK_DIR=""
LOG_FILE=""

# -----------------------------------------------------------------------------
# Slack failure report
#
# Posts this task's error into the job's Slack thread. Never allowed to change
# the exit status Tractor sees. INT/TERM (Tractor kill / interrupt) are reported
# as interruptions.
# -----------------------------------------------------------------------------

#######################################
# Posts this task's failure to the job's Slack thread.
# Does nothing if SLACK_TS is empty or the notifier script is missing.
# Globals:
#   SLACK_TS, SLACK_CONFIG, SCRIPT_DIR, HFS, JID, TID, LOP_NODE, FRAME,
#   FAIL_REASON, LOG_FILE
# Arguments:
#   The exit status the task is failing with.
# Outputs:
#   Writes log messages to stdout.
# Returns:
#   0, whether or not the message sent.
#######################################
notify_slack_failure() {
    local rc="$1"

    [[ -n "$SLACK_TS" ]] || return 0

    local script="${SCRIPT_DIR}/slack_error_messaging.py"
    if [[ ! -f "$script" ]]; then
        log "WARNING: Slack notifier not found: $script"
        return 0
    fi

    # Houdini's bundled Python ships requests and needs no license.
    local py="python3"
    if [[ -n "${HFS:-}" && -x "${HFS}/python/bin/python3" ]]; then
        py="${HFS}/python/bin/python3"
    fi

    local args=(
        --job_ts "$SLACK_TS"
        --job_id "$JID"
        --task_id "$TID"
        --task_title "Pass: ${LOP_NODE##*/} - Frame: $FRAME"
        --pass_name "${LOP_NODE##*/}"
        --frame "$FRAME"
        --host "$(hostname -s 2>/dev/null || echo unknown)"
        --exit_code "$rc"
        --error_msg "$FAIL_REASON"
    )
    if [[ -n "$LOG_FILE" && -s "$LOG_FILE" ]]; then
        args+=(--error_file "$LOG_FILE")
    fi
    if [[ -n "$SLACK_CONFIG" ]]; then
        args+=(--config "$SLACK_CONFIG")
    fi
    if [[ "$rc" -eq 130 || "$rc" -eq 143 ]]; then
        args+=(--interrupted)
    fi

    log "Reporting failure to Slack"
    # Short timeout: Tractor hard-kills soon after an interrupt.
    timeout 30 "$py" "$script" "${args[@]}" ||
        log "WARNING: Slack failure notification did not send"
}

# -----------------------------------------------------------------------------
# Cleanup
#
# EXIT is invoked for both normal and error exits.
#
# Preserve the original return code so failures continue to propagate back to
# Tractor after cleanup has completed.
# -----------------------------------------------------------------------------

#######################################
# Reports a failure to Slack, removes the task workspace and exits with the
# original status.
# Globals:
#   WORK_DIR
# Outputs:
#   Writes log messages to stdout.
# Returns:
#   Exits with the status the script was exiting with.
#######################################
cleanup() {
    local rc=$?

    if [[ "$rc" -ne 0 ]]; then
        notify_slack_failure "$rc"
    fi

    if [[ -n "$WORK_DIR" ]]; then
        log "Cleaning temporary workspace: $WORK_DIR"
        rm -rf -- "$WORK_DIR"
    fi

    exit "$rc"
}

trap cleanup EXIT

# Convert termination signals into normal shell exits. The EXIT trap above
# then performs cleanup while preserving a meaningful status for Tractor.
trap 'exit 130' INT
trap 'exit 143' TERM

# -----------------------------------------------------------------------------
# Validation
# -----------------------------------------------------------------------------

[[ -f "$HIP_FILE" ]] ||
    die "HIP file does not exist: $HIP_FILE"

[[ "$FRAME" =~ ^-?[0-9]+([.][0-9]+)?$ ]] ||
    die "Invalid frame: $FRAME"

[[ "$JID" =~ ^[0-9]+$ ]] ||
    die "Invalid Tractor JID: $JID"

[[ "$TID" =~ ^[0-9]+$ ]] ||
    die "Invalid Tractor TID: $TID"

[[ "$SLOTS" =~ ^[1-9][0-9]*$ ]] ||
    die "Invalid Tractor slot count: $SLOTS"

# -----------------------------------------------------------------------------
# Resolve software from active Rez environment
# -----------------------------------------------------------------------------

HYTHON="$(command -v hython)" ||
    die "hython not found in active Rez environment"

HUSK="$(command -v husk)" ||
    die "husk not found in active Rez environment"

# CREATE_USD_STAGE="$(command -v python/houdini_pipeline/direct_karma_submission/create_usd_stage.py)" ||
#     die "create_usd_stage.py not found in active Rez environment"

CREATE_USD_STAGE="${SCRIPT_DIR}/create_usd_stage.py"

[[ -f "$CREATE_USD_STAGE" ]] ||
    die "create_usd_stage.py not found: $CREATE_USD_STAGE"

# -----------------------------------------------------------------------------
# Idempotency
#
# If the final render already exists and is non-empty, there is nothing to do.
# Check this before creating any temporary state.
# -----------------------------------------------------------------------------

if [[ -s "$OUTPUT" ]]; then
    log "Output already exists; nothing to do:"
    log "  $OUTPUT"
    exit 0
fi

# -----------------------------------------------------------------------------
# Local temporary task workspace
# -----------------------------------------------------------------------------

TMP_BASE="${HOUDINI_TEMP_DIR:-/tmp}"
WORK_DIR="${TMP_BASE}/tractor_${JID}_${TID}"

USD_FILE="${WORK_DIR}/stage.usd"
USD_TMP="${WORK_DIR}/stage.tmp.$$.usd"

EXT="${OUTPUT##*.}"
HUSK_TMP="${WORK_DIR}/render.tmp.$$.${EXT}"
LOG_FILE="${WORK_DIR}/task.log"

mkdir -p "$WORK_DIR"
mkdir -p "$(dirname "$OUTPUT")"

# -----------------------------------------------------------------------------
# Diagnostics
# -----------------------------------------------------------------------------

log "Starting Karma render"
log "  JID:        $JID"
log "  TID:        $TID"
log "  Slots:      $SLOTS"
log "  Frame:      $FRAME"
log "  HIP:        $HIP_FILE"
log "  LOP:        $LOP_NODE"
log "  Output Tmp: $HUSK_TMP"
log "  Output:     $OUTPUT"
log "  Workspace:  $WORK_DIR"
log "  USD Tmp:    $USD_TMP"
log "  USD:        $USD_FILE"

log "Resolved Rez environment:"
log "  hython:     $HYTHON"
log "  husk:       $HUSK"
log "  USD helper: $CREATE_USD_STAGE"

# -----------------------------------------------------------------------------
# Generate USD
#
# Write to a temporary file first, then rename it into place. A failed or
# interrupted export therefore cannot leave stage.usd looking valid.
# -----------------------------------------------------------------------------

if [[ -s "$USD_FILE" ]]; then

    log "Reusing existing USD stage:"
    log "  $USD_FILE"

else

    log "Generating USD stage"

    rm -f -- "$USD_TMP"

    "$HYTHON" "$CREATE_USD_STAGE" \
        -f "$HIP_FILE" \
        -n "$LOP_NODE" \
        -o "$USD_TMP" \
        -F "$FRAME" \
        2>&1 | tee -a "$LOG_FILE"

    [[ -s "$USD_TMP" ]] ||
        die "USD generation completed without producing a valid USD"

    mv -f -- "$USD_TMP" "$USD_FILE"

    log "USD generation complete:"
    log "  $USD_FILE"

fi

# -----------------------------------------------------------------------------
# Render
#
# Husk thread count follows Tractor's allocated slot count rather than using
# -j 0 and potentially consuming all CPUs available on the blade.
# -----------------------------------------------------------------------------

log "Starting Husk"
log "  Threads: $SLOTS"

rm -f -- "$HUSK_TMP"

"$HUSK" \
    -VaT3 \
    --windows-console none \
    -s /Render/rendersettings \
    --make-output-path \
    -o "$HUSK_TMP" \
    -f "$FRAME" \
    -R BRAY_HdKarma \
    --threads "$SLOTS" \
    --ocio 1 \
    --purpose geometry,render \
    --complexity veryhigh \
    "$USD_FILE" \
    2>&1 | tee -a "$LOG_FILE"

# ---------------------------------------------------------------------------
# Verify
# ---------------------------------------------------------------------------

[[ -s "$HUSK_TMP" ]] ||
    die "Husk exited successfully but expected output was not created: $OUTPUT"

mv -f -- "$HUSK_TMP" "$OUTPUT"

log "Render completed successfully:"
log "  $OUTPUT"