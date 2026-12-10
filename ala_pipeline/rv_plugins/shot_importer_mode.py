"""RV package mode that adds the ALA Shot Importer to ALA Tools.

RV loads this mode at startup, before its tk-rv bootstrap swaps in the final
Toolkit core. The mode therefore must not import sgtk, shotgun_utils or the
shot_importer payload itself. It imports the payload only once RV's bootstrap
completion callback has sent "sgtk-engine-bootstrapped".
"""

import importlib
import sys
from types import ModuleType
from typing import Optional

from rv import extra_commands, rvtypes

BOOTSTRAPPED_EVENT = "sgtk-engine-bootstrapped"
PAYLOAD_MODULE = "shot_importer"


def _engine_running() -> bool:
    """Checks whether a Toolkit engine is already running.

    For example when this mode loaded late. Looks the module up in sys.modules
    rather than importing it, so it never triggers an early `import sgtk`.

    Returns:
        True if an engine is running.
    """
    sgtk = sys.modules.get("sgtk")
    if sgtk is None:
        return False
    try:
        return sgtk.platform.current_engine() is not None
    except Exception:
        return False


class ShotImporterMode(rvtypes.MinorMode):
    """RV mode that loads the Shot Importer once Toolkit has bootstrapped."""
    def __init__(self) -> None:
        """Registers the mode, its bootstrap event and its menu item."""
        rvtypes.MinorMode.__init__(self)
        self._payload: Optional[ModuleType] = None
        self.init(
            "shot-importer",
            [
                (BOOTSTRAPPED_EVENT, self._on_bootstrapped, "Load ALA Shot Importer"),
            ],
            None,
            [
                ("ALA Tools", [
                    ("Shot/Sequence Importer", self.shot_importer, None, None),
                ])
            ]
        )

    def _load_payload(self) -> Optional[ModuleType]:
        """Imports the shot_importer payload once an engine is running.

        Returns:
            The payload module, or None if no engine is running yet.
        """
        if self._payload is None and _engine_running():
            self._payload = importlib.import_module(PAYLOAD_MODULE)
        return self._payload

    def _on_bootstrapped(self, event: object) -> None:
        """Loads the payload when RV's Toolkit bootstrap finishes.

        The event is passed on to other modes.

        Args:
            event: The bootstrap event.
        """
        event.reject()  # let sgtk_bootstrap and other modes see the event too
        self._load_payload()

    def shot_importer(self, event: object) -> None:
        """Shows the Shot Importer dialog.

        Shows a message instead if ShotGrid is still initialising.

        Args:
            event: The menu event.
        """
        payload = self._load_payload()
        if payload is None:
            extra_commands.displayFeedback("ShotGrid is still initialising, try again shortly.", 3.0)
            return
        payload.TaskSelectionDialog.show_dialog()


def createMode() -> ShotImporterMode:
    """Creates the mode for RV to load.

    Returns:
        The mode.
    """
    return ShotImporterMode()
