"""RV package mode that updates sources to their latest version.

Adds two options under the ALA Tools menu, for the current source or all
sources. Sources whose file name has [_.]v###[_.], like shot.v003.mov or
shot_v003.####.exr, are repointed to the latest version that has files.
"""

import os
import re
from pathlib import Path

from rv import commands, extra_commands, rvtypes

_VERSION_RE = re.compile(r"^v(\d+)$")


def update_to_latest_version_path(update_all: bool = True) -> None:
    """Updates the current source, or all sources, to the latest version.

    Shows how many sources changed.

    Args:
        update_all: Whether to update every source instead of the current one.
    """
    updated_nodes = 0

    if update_all:
        source_nodes = commands.nodesOfType("RVFileSource")
        source_node_amount = len(source_nodes)
        for node in source_nodes:
            updated_nodes += update_source_node(node)
    else:
        if commands.sourcesAtFrame(commands.frame()):
            source_node_amount = 1
            source_node = commands.sourcesAtFrame(commands.frame())[0]
            updated_nodes += update_source_node(source_node)
        else:
            source_node_amount = 0
            updated_nodes = 0

    msg = f"Updated {updated_nodes} of {source_node_amount} sources to latest version."
    extra_commands.displayFeedback(msg, 3.0)

def update_source_node(node: str) -> int:
    """Updates a source node to its latest version.

    Args:
        node: The RVFileSource node.

    Returns:
        1 if the source changed, otherwise 0.
    """
    current_files = commands.getStringProperty(node + ".media.movie")[0]
    additional_media = list(commands.getStringProperty(node + ".media.movie"))[1:]

    versioned_files_path = get_latest_version_path(current_files)

    if not versioned_files_path:
        return 0

    all_media = [versioned_files_path] + additional_media
    commands.setSourceMedia(node, all_media)

    group = commands.nodeGroup(node)
    extra_commands.setUIName(group, str(Path(versioned_files_path).name))

    return 1

def get_latest_version_path(current_files: str) -> str:
    """Gets a source's path under its latest version.

    Versions without files are skipped.

    Args:
        current_files: The source's media path.

    Returns:
        The new path, or None if the source is already on its latest version or
        has no v### folder.
    """
    current_files = os.path.abspath(current_files)

    current_dir = os.path.dirname(current_files)
    relative_parts = []

    while True:
        name = os.path.basename(current_dir)

        match = _VERSION_RE.match(name)
        if match:
            version_dir = current_dir
            old_version_num = match.group(1) # e.g. "096"
            break

        parent_dir = os.path.dirname(current_dir)
        if parent_dir == current_dir:
            print(f"No version directory matching 'v###' found in '{current_files}'")
            return None

        relative_parts.insert(0, name)
        current_dir = parent_dir

    version_parent = os.path.dirname(version_dir)

    versions = []
    for entry in os.listdir(version_parent):
        match = _VERSION_RE.match(entry)
        if match:
            versions.append((int(match.group(1)), entry)) # e.g. 108, "v108"

    if not versions:
        print(f'No version directories found under "{version_parent}"')
        return None

    versions.sort(reverse=True)

    for version in versions:
        if int(version[0]) == int(old_version_num):
            print(f'Latest version already found for "{current_files}"')
            return

        next_version_name = version[1]
        filename = os.path.basename(current_files)

        new_filename = re.sub(
            rf"(?<=[._])v{old_version_num}(?=[._])",
            next_version_name,
            filename,
        )

        if new_filename == filename:
            continue

        filepath = os.path.join(
            version_parent,
            next_version_name,
            *relative_parts,
            new_filename,
        )

        files_exist = False
        existing_files = commands.existingFilesInSequence(filepath)
        for file in existing_files:
            if Path(file).exists():
                files_exist = True

        if files_exist:
            return filepath

    return None

class UpdateVersionsMode(rvtypes.MinorMode):
    """RV mode that adds the update to latest options to ALA Tools."""
    def __init__(self) -> None:
        """Registers the mode and its menu items."""
        rvtypes.MinorMode.__init__(self)
        self.init(
            "update-to-latest-version",
            None,
            None,
            [("ALA Tools", [
                ("Update to Latest Version - Current", self.update_single, None, None),
                ("Update to Latest Version - All", self.update_all, None, None),
            ])],
        )

    def update_single(self, event: object) -> None:
        """Updates the current source to its latest version.

        Args:
            event: The menu event.
        """
        update_to_latest_version_path(update_all=False)

    def update_all(self, event: object) -> None:
        """Updates all sources to their latest version.

        Args:
            event: The menu event.
        """
        update_to_latest_version_path(update_all=True)


def createMode() -> UpdateVersionsMode:
    """Creates the mode for RV to load.

    Returns:
        The mode.
    """
    return UpdateVersionsMode()