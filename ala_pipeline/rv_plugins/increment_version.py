"""
increment_version.py  --  RV package mode: ALA Increment Version

Adds under an ALA Tools menu, four different increment options. For sourced files 
whose name has [_.]v{03d}[_.] (shot.v003.mov, shot_v003.####.exr, shot_v003.1001.exr) 
the source is repointed to the next valid version. Sourced files can be incremented
all at once or only the current one and also either incremented up or down
"""

import os
import re
from pathlib import Path
from typing import Optional

from rv import commands, extra_commands, rvtypes

_VERSION_RE = re.compile(r"^v(\d+)$")


def increment_frame_version(increment_negative: bool = False, increment_all: bool = False) -> None:
    updated_nodes = 0

    if increment_all:
        source_nodes = commands.nodesOfType("RVFileSource")
        source_node_amount = len(source_nodes)
        for node in source_nodes:
            updated_nodes += increment_source_node(node, increment_negative)
    else:
        if commands.sourcesAtFrame(commands.frame()):
            source_node_amount = 1
            source_node = commands.sourcesAtFrame(commands.frame())[0]
            updated_nodes += increment_source_node(source_node, increment_negative)
        else:
            source_node_amount = 0
            updated_nodes = 0

    if increment_negative == True:
        direction = "down"
    else:
        direction = "up"

    msg = f"Incremented {direction} {updated_nodes} of {source_node_amount} sources to the next version."
    extra_commands.displayFeedback(msg, 3.0)

def increment_source_node(node: str, increment_negative: bool) -> int:
    current_files = commands.getStringProperty(node + ".media.movie")[0]
    additional_media = list(commands.getStringProperty(node + ".media.movie"))[1:]

    versioned_files_path = get_next_version_path(current_files, increment_negative)

    if not versioned_files_path:
        return 0

    all_media = [versioned_files_path] + additional_media
    commands.setSourceMedia(node, all_media)

    group = commands.nodeGroup(node)
    extra_commands.setUIName(group, str(Path(versioned_files_path).name))

    return 1

def get_next_version_path(current_files: str, increment_negative: bool) -> Optional[str]:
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

    versions.sort(reverse = increment_negative)

    current_version = (int(old_version_num), f"v{old_version_num}")

    try:
        index = versions.index(current_version)
    except ValueError:
        print(f"Current version v{old_version_num} not found within searched versions.")
        return None

    if index + 1 == len(versions):
        print(f"Highest version reached for '{current_files}'")
        return None
    elif index + 1 < len(versions):
        for version in versions[index+1:]:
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
    else:
        print(f"Next version files do not exist for '{current_files}'")
        return None

class IncrementVersionsMode(rvtypes.MinorMode):
    def __init__(self):
        rvtypes.MinorMode.__init__(self)
        self.init(
            "increment-frame-version",
            None,
            None,
            [
                ("ALA Tools", [
                    ("Increment Versions Up", self.increment_up, "Ctrl+PgUp", None),
                    ("Increment Versions Up - All", self.increment_up_all, None, None),
                    ("Increment Versions Down", self.increment_down, "Ctrl+PgDown", None),
                    ("Increment Versions Down - All", self.increment_down_all, None, None),
                ])
            ]
        )

    def increment_up(self, event):
        increment_frame_version(increment_negative=False, increment_all=False)

    def increment_up_all(self, event):
        increment_frame_version(increment_negative=False, increment_all=True)

    def increment_down(self, event):
        increment_frame_version(increment_negative=True, increment_all=False)

    def increment_down_all(self, event):
        increment_frame_version(increment_negative=True, increment_all=True)


def createMode():
    return IncrementVersionsMode()