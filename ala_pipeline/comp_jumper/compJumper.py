"""Nuke panel that copies a comp script to another shot.

The script is saved as the next comp version of the selected shot and the
session switches to it, with lighting and plate Read nodes, cameras and the
frame range repointed to that shot.
"""

import os
import re
import glob
from pathlib import Path
from typing import Optional

import nuke
import sgtk
import shotgun_utils
from nukescripts import panels

import compHelpers

if nuke.NUKE_VERSION_MAJOR < 16:
    from PySide2 import QtWidgets
else:
    from PySide6 import QtWidgets

# --- Toolkit templates -------------------------------------------------------
WIP_ROOT_TEMPLATE = "wip_shot_task_root"
NUKE_WIP_BUILD_TEMPLATE = "nuke_wip_shot_build_path"

# --- Department folder layout (relative to a shot folder) --------------------
# Shared by the Read-node regexes and the "find latest" path builders, so the
# two can't drift apart.
LIGHT_RENDERS_PARTS = ("departments", "light", "lighting", "renders")
LIGHT_PASS_EXR_PARTS = ("lightgroups", "primary", "exr")  # under renders/<version>/<pass>/
COMP_DEPT_PARTS = ("departments", "comp")
PLATE_REVIEW_DIR = "review"                               # under comp/<plateFolder>/
PLATE_EXR_DIR = "exr"                                     # under review/<version>/


def _rx(*parts: str) -> str:
    """Joins literal path parts into an escaped regex fragment.

    Args:
        *parts: The path parts to join.

    Returns:
        The escaped regex fragment.
    """
    return re.escape("/".join(parts))


LIGHTING_READ_RE = re.compile(
    rf'^{_rx(*LIGHT_RENDERS_PARTS)}/[^/]+/(?P<pass>[^/]+)/{_rx(*LIGHT_PASS_EXR_PARTS)}/[^/]+$'
)
PLATE_READ_RE = re.compile(
    rf'^{_rx(*COMP_DEPT_PARTS)}/(?P<plateFolder>[^/]+)/{_rx(PLATE_REVIEW_DIR)}/[^/]+/{_rx(PLATE_EXR_DIR)}/[^/]+$'
)

FRAME_FILE_RE = re.compile(r'^(?P<head>[^.].*)\.(?P<frame>\d+)\.(?P<ext>[A-Za-z0-9]+)$')
# name.1001.exr -> head, frame, ext. Leading [^.] to skip hidden files (.DS_Store, .nfs...).


class JumperUI(QtWidgets.QWidget):
    """Panel for copying the current comp script to another shot."""
    def __init__(self, parent: Optional[QtWidgets.QWidget] = None) -> None:
        """Builds the UI and populates the shot tree.

        Args:
            parent: The parent widget, if any.
        """
        super().__init__(parent)
        self.tk = shotgun_utils.get_tk()
        self.makeUI()
        self.populateShots()

    def makeUI(self) -> None:
        """Creates the source label, note, shot tree and button."""
        layout = QtWidgets.QVBoxLayout(self)

        self.sourceLabel = QtWidgets.QLabel()
        layout.addWidget(self.sourceLabel)
        self.updateSourceLabel()

        note = QtWidgets.QLabel("Saves this script as the next comp version of the "
                                "selected shot and switches this session to it. "
                                "Read nodes and camera are repointed to that shot.")
        note.setWordWrap(True)
        layout.addWidget(note)

        self.shotTree = QtWidgets.QTreeWidget()
        self.shotTree.setHeaderHidden(True)
        self.shotTree.setSelectionMode(QtWidgets.QAbstractItemView.SingleSelection)
        layout.addWidget(self.shotTree)

        self.copyButton = QtWidgets.QPushButton("Copy to Selected Shot")
        self.copyButton.clicked.connect(self.onCopy)
        layout.addWidget(self.copyButton)

    def updateSourceLabel(self) -> None:
        """Shows the current shot as the source."""
        self.sourceLabel.setText(f"<b>Source:</b> {compHelpers.current_shot()}")

    def populateShots(self) -> None:
        """Fills the shot tree with sequences and shots."""
        compHelpers.build_shot_tree(self.shotTree, self.tk, False)

    def selectedShotSeq(self) -> Optional[tuple[str, str]]:
        """Gets the shot and sequence of the selected shot item.

        Returns:
            The (shot, sequence) of the selected item, or None if no shot is
            selected.
        """
        items = [item for item in self.shotTree.selectedItems() if item.parent()]
        if not items:
            return None
        item = items[0]
        sequence = item.data(0, compHelpers.SEQUENCE_ROLE) or item.parent().text(0)
        return item.text(0), sequence

    def onCopy(self) -> None:
        """Copies this script to the selected shot after confirmation.

        Shows a message if no shot is selected or the copy fails, saying
        whether the session was already saved to the target file.
        """
        selection = self.selectedShotSeq()
        if not selection:
            nuke.message("Select a shot to copy to.")
            return
        target_shot, target_sequence = selection

        try:
            next_wip_path = get_next_file(self.tk, target_shot, target_sequence)
        except Exception as e:
            nuke.message(f"Can't copy to {target_shot}:\n{e}")
            return

        if not nuke.ask(f"Copy {compHelpers.current_shot()} to {target_shot}?\n\nThis session will be saved as and switched to:\n{next_wip_path}"):
            return

        source_shot = compHelpers.current_shot()
        try:
            copy_comp_to_shot(self.tk, next_wip_path, source_shot, target_shot)
        except Exception as e:
            import traceback
            traceback.print_exc()
            if os.path.normpath(nuke.root().name()) == os.path.normpath(next_wip_path):
                nuke.message(f"Copy to {target_shot} failed after saving.\n"
                             f"This session is now on:\n{next_wip_path}\n"
                             f"Read nodes/camera may still point at {source_shot}.\n\n{e}")
            else:
                nuke.message(f"Copy to {target_shot} failed; nothing was saved.\n"
                             f"Target file: {next_wip_path}\n\n{e}")
            return
        finally:
            self.updateSourceLabel()

def compJumper() -> None:
    """Opens the Comp Jumper panel in the Properties pane.

    Does nothing if the session has no shot context.
    """
    if not compHelpers.has_shot_context("Comp Jumper"):
        return

    nuke.JumperUI = JumperUI
    pane = nuke.getPaneFor('Properties.1')
    panels.registerWidgetAsPanel('nuke.JumperUI', 'Jumper', 'ala.Jumper', True).addToPane(pane)

def get_next_file(tk: sgtk.Sgtk, shot: str, sequence: str) -> str:
    """Gets the next comp WIP build path for a shot.

    Creates the path's folder if it doesn't exist.

    Args:
        tk: The Toolkit instance.
        shot: The shot code.
        sequence: The sequence code.

    Returns:
        The path of the next comp build version.
    """
    first_name = os.getenv('CREWNAME').split(".")[0]
    last_name = os.getenv('CREWNAME').split(".")[1]

    fields = {}
    fields['HumanUser.firstname'] = first_name
    fields['HumanUser.lastname'] = last_name
    fields['Shot'] = shot
    fields['Sequence'] = sequence
    fields['Step'] = compHelpers.COMP_STEP
    fields['Task'] = compHelpers.COMP_TASK

    base_path = tk.templates[WIP_ROOT_TEMPLATE].apply_fields(fields)

    fields['version'] = get_latest_version_num(base_path) + 1

    file_path = tk.templates[NUKE_WIP_BUILD_TEMPLATE].apply_fields(fields)

    Path(file_path).parent.mkdir(parents=True, exist_ok=True)

    return file_path

def get_latest_version_num(sequence_path: str) -> int:
    """Finds the highest comp build version under a WIP root.

    Args:
        sequence_path: The shot task's WIP root folder.

    Returns:
        The highest version number, or 0 if there are no builds.
    """
    pattern = os.path.join(
        sequence_path,
        "*",
        "nuke",
        "build",
        f"*_{compHelpers.COMP_STEP}_{compHelpers.COMP_TASK}.v*.nk",
    )

    files = glob.glob(pattern)

    latest_file = max(files, key=get_version_num, default=None)

    return get_version_num(latest_file) if latest_file else 0

def get_version_num(path: str) -> int:
    """Gets the version number from a .v###.nk path.

    Args:
        path: The Nuke script path.

    Returns:
        The version number.
    """
    return int(re.search(r'\.v(\d+)\.nk$', path).group(1))

def copy_comp_to_shot(tk: sgtk.Sgtk, next_wip_path: str, source_shot: str, target_shot: str) -> None:
    """Saves the session as the target shot's next version and repoints it.

    Sets the root frame range, Read nodes and cameras for the target shot,
    saves again and shows a summary of what changed.

    Args:
        tk: The Toolkit instance.
        next_wip_path: The path to save the session to.
        source_shot: The shot the session is currently on.
        target_shot: The shot to copy to.

    Raises:
        ValueError: If the shot folders can't be resolved or are the same. This
            happens before anything is saved.
    """
    # Resolve both shot folders up front so nothing depends on the engine's
    # context switch during Save As, and fail before touching the session.
    source_ctx = sgtk.platform.current_engine().context
    if not source_ctx.entity or source_ctx.entity.get('name') != source_shot:
        raise ValueError(f"Current ShotGrid context is not {source_shot}.")
    if not source_ctx.entity_locations:
        raise ValueError(f"No folder found on disk for shot {source_shot}.")
    source_shot_path = source_ctx.entity_locations[0]

    target_shot_path = resolve_target_shot_path(tk, next_wip_path, target_shot)

    if os.path.normpath(source_shot_path) == os.path.normpath(target_shot_path):
        raise ValueError(f"Source and target resolve to the same shot folder:\n{target_shot_path}")

    # Copies the file over to the next version
    nuke.scriptSaveAs(next_wip_path)

    target_ctx = sgtk.platform.current_engine().context
    context_switched = bool(target_ctx.entity) and target_ctx.entity.get('name') == target_shot

    range_set = set_root_frame_range(target_shot)

    read_successes, failed_sequences, read_total = repoint_read_nodes(source_shot_path, target_shot_path)

    camera_successes, failed_cameras = repoint_cameras(source_shot, target_shot)
    camera_total = len([
        node for node in nuke.allNodes()
        if node.Class().startswith("Camera")
    ])

    nuke.scriptSave()

    summary = f"{read_successes} out of {read_total} context-related Read nodes changed.\n{camera_successes} out of {camera_total} Camera nodes changed."

    if not context_switched:
        summary += f"\n\nShotGrid context did not switch to {target_shot}; reopen the file to update the context."

    if not range_set:
        summary += "\n\nCouldn't set the root frame range: head in/tail out is missing on the target shot in ShotGrid."

    if failed_sequences:
        summary += "\n\nFailed Read node sequences:"
        for sequence in failed_sequences:
            summary += f"\n• {sequence}"

    if failed_cameras:
        summary += "\n\nFailed Camera nodes:"
        for camera in failed_cameras:
            summary += f"\n• {camera}"

    nuke.message(summary)

def resolve_target_shot_path(tk: sgtk.Sgtk, next_wip_path: str, target_shot: str) -> str:
    """Gets the target shot's folder on disk.

    Args:
        tk: The Toolkit instance.
        next_wip_path: The target shot's next comp build path.
        target_shot: The target shot code.

    Returns:
        The first folder on disk for the target shot.

    Raises:
        ValueError: If next_wip_path doesn't resolve to target_shot or the shot
            has no folder on disk.
    """
    ctx = tk.context_from_path(next_wip_path)
    entity = ctx.entity
    if not entity or entity.get('type') != 'Shot':
        raise ValueError(f"Couldn't resolve a Shot context from:\n{next_wip_path}")
    if entity.get('name') != target_shot:
        raise ValueError(f"Target path resolved to shot {entity.get('name')}, expected {target_shot}:\n{next_wip_path}")
    locations = ctx.entity_locations
    if not locations:
        raise ValueError(f"No folder found on disk for shot {target_shot}.")
    return locations[0]

def set_root_frame_range(shot: str) -> bool:
    """Sets and locks the root frame range to a shot's head in and tail out.

    Args:
        shot: The shot code.

    Returns:
        True if the range was set, False if head in or tail out is missing in
        ShotGrid.
    """
    tk = shotgun_utils.get_tk()
    sg_shot = tk.shotgun.find_one(
        'Shot',
        [['code', 'is', shot], ['project', 'is', tk.context_from_path(nuke.root().name()).project]],
        ['sg_head_in', 'sg_tail_out'],
    )
    if not sg_shot or sg_shot['sg_head_in'] is None or sg_shot['sg_tail_out'] is None:
        return False

    root = nuke.root()
    root['first_frame'].setValue(sg_shot['sg_head_in'])
    root['last_frame'].setValue(sg_shot['sg_tail_out'])
    root['lock_range'].setValue(True)
    return True

def repoint_read_nodes(source_shot_path: str, target_shot_path: str) -> tuple[int, list[str], int]:
    """Repoints context-related Read nodes to the target shot's renders.

    Lighting pass and plate Read nodes under the source shot folder are pointed
    at the latest matching render in the target shot. Read nodes with no match
    are disabled.

    Args:
        source_shot_path: The source shot's folder.
        target_shot_path: The target shot's folder.

    Returns:
        The number repointed, the relative paths that failed and the number of
        context-related Read nodes.
    """
    successes = 0
    failed_sequences = []
    total = 0

    # Directory for the previous shot in the jobs folder with end stripped to "/"
    source_prefix = f"{source_shot_path.rstrip('/')}/"

    for read_node in nuke.allNodes('Read'):
        # Previous render path
        path = read_node['file'].value()

        # Relative path for the departments
        relative = path[len(source_prefix):]

        lighting_match = LIGHTING_READ_RE.match(relative)
        plate_match = PLATE_READ_RE.match(relative)

        # Get target directory to change the read node's file
        target_dir = None
        if lighting_match:
            target_dir = find_latest_pass_dir(target_shot_path, lighting_match.group('pass'))
        elif plate_match:
            target_dir = find_latest_plate_dir(target_shot_path, plate_match.group('plateFolder'))
        else:
            continue

        new_path = None
        if target_dir and os.path.isdir(target_dir):
            new_path = create_seq_path(target_dir)

        if new_path:
            populated_read_node = populate_read_node(new_path, read_node)
            if populated_read_node:
                successes += 1
            else:
                failed_sequences.append(relative)
        else:
            read_node['disable'].setValue(True)
            failed_sequences.append(relative)

        total += 1

    return (successes, failed_sequences, total)

def find_latest_pass_dir(shot_path: str, pass_name: str) -> Optional[str]:
    """Finds the latest lighting render folder for a pass.

    Args:
        shot_path: The shot's folder.
        pass_name: The lighting pass name.

    Returns:
        The primary exr folder of the latest render version that has files for
        the pass, or None.
    """
    renders_dir = Path(shot_path).joinpath(*LIGHT_RENDERS_PARTS)
    if not renders_dir.is_dir():
        return None
    for version in sorted((p.name for p in renders_dir.iterdir() if p.is_dir()), reverse=True):
        exr_dir = renders_dir.joinpath(version, pass_name, *LIGHT_PASS_EXR_PARTS)
        if exr_dir.is_dir() and any(exr_dir.iterdir()):
            return str(exr_dir)
    return None

def find_latest_plate_dir(shot_path: str, plate_folder: str) -> Optional[str]:
    """Finds the latest review folder for a plate.

    Args:
        shot_path: The shot's folder.
        plate_folder: The plate's folder under the comp department.

    Returns:
        The exr folder of the latest review version, or None.
    """
    review_dir = Path(shot_path).joinpath(*COMP_DEPT_PARTS, plate_folder, PLATE_REVIEW_DIR)
    if not review_dir.is_dir():
        return None
    for version in sorted((p.name for p in review_dir.iterdir() if p.is_dir()), reverse=True):
        exr_dir = review_dir / version / PLATE_EXR_DIR
        if exr_dir.is_dir():
            return str(exr_dir)
    return None

def create_seq_path(target_dir: str) -> Optional[str]:
    """Creates a Nuke image sequence path with the right frame padding.

    Args:
        target_dir: The folder of frames.

    Returns:
        The path of the first frame file found, with its frame number replaced
        by #'s, or None if there are no frame files.
    """
    for filename in os.listdir(target_dir):
        match = FRAME_FILE_RE.match(filename)
        if not match:
            continue

        head = match.group("head")
        frame = match.group("frame")
        ext = match.group("ext")

        file_seq = f"{head}.{('#' * len(frame))}.{ext}"
        ## Result: shot001_plate_v001.####.jpeg
        image_sequence_path = os.path.join(target_dir, file_seq)
        ## Result: /this/random/path/seq001/shot001/comp/shot001_plate_v001.####.jpeg

        return image_sequence_path

    return None


def populate_read_node(image_sequence_path: str, read_node: nuke.Node) -> Optional[nuke.Node]:
    """Points a Read node at an image sequence.

    The frame range is set from the frames on disk.

    Args:
        image_sequence_path: The sequence path, with #'s for the frame number.
        read_node: The Read node.

    Returns:
        The Read node, or None if the sequence's folder has no frames.
    """
    imageSequenceFolder = os.path.split(image_sequence_path)[0]
    frame_matches = [
        FRAME_FILE_RE.match(f)
        for f in os.listdir(imageSequenceFolder)
    ]
    ## Result: ['shot001_plate_v001.1001.jpeg', 'shot001_plate_v001.1002.jpeg', ...]

    frame_nums = [
        int(m.group("frame"))
        for m in frame_matches
        if m
    ]
    ## Result [1001, 1002, ...]

    if not frame_nums:
        return None

    first_frame_num = min(frame_nums)
    last_frame_num = max(frame_nums)

    read_node['file'].setValue(image_sequence_path)
    read_node['first'].setValue(first_frame_num)
    read_node['last'].setValue(last_frame_num)
    read_node['origfirst'].setValue(first_frame_num)
    read_node['origlast'].setValue(last_frame_num)
    read_node['on_error'].setValue(3)

    return read_node

def repoint_cameras(source_shot: str, target_shot: str) -> tuple[int, list[str]]:
    """Repoints file-based camera nodes to the target shot's latest camera.

    USD cameras also have their prim path set to the target shot's camera.

    Args:
        source_shot: The shot the cameras currently point at.
        target_shot: The shot to repoint them to.

    Returns:
        The number repointed and the names of the cameras that failed.
    """
    successes = 0
    failed_cameras = []

    camera_nodes = [
        node for node in nuke.allNodes()
        if node.Class().startswith("Camera") and node.knob("file")
    ]

    for camera_node in camera_nodes:
        template_name = find_camera_template(camera_node, source_shot)

        if not template_name:
            failed_cameras.append(camera_node.name())
            continue

        new_path = compHelpers.find_latest_camera_path(target_shot, template_name)
        if not new_path:
            failed_cameras.append(camera_node.name())
            continue

        if not camera_node.knob('import_prim_path'):
            # Alembic camera: no prim path to keep in sync
            camera_node['file'].setValue(new_path)
        else:
            prim_path = f'/{target_shot}_cam'

            # Turn import off while swapping so Nuke never loads the new file
            # with the old shot's prim path (that causes "prim does not exist in stage")
            import_knob = camera_node.knob('import_enabled')
            if import_knob:
                import_knob.setValue(False)

            camera_node['import_prim_path'].setValue(prim_path)
            camera_node['file'].setValue(new_path)

            if import_knob:
                import_knob.setValue(True)

        successes += 1

        if camera_node.knob('Reload'):
            camera_node['Reload'].execute()

    return (successes, failed_cameras)

def find_camera_template(camera_node: nuke.Node, shot: str) -> Optional[str]:
    """Gets the camera template name for a camera node.

    Args:
        camera_node: The camera node.
        shot: The shot code.

    Returns:
        The template name, or None if it can't be found.
    """
    tk = shotgun_utils.get_tk()

    template = compHelpers.get_camera_template(camera_node, tk, shot)

    return template


if __name__ == "__main__":
    compJumper()
