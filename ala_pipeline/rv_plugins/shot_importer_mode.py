"""
shot_importer_mode.py  --  RV package mode: ALA Shot importer

Adds the Shot Importer tool under an ALA Tools menu.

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
    """True when a Toolkit engine is already up, e.g. this mode loaded late.

    Looks the module up in sys.modules rather than importing it, so it never
    triggers an early `import sgtk`.
    """
    sgtk = sys.modules.get("sgtk")
    if sgtk is None:
        return False
    try:
        return sgtk.platform.current_engine() is not None
    except Exception:
        return False


class ShotImporterMode(rvtypes.MinorMode):
    def __init__(self) -> None:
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
        if self._payload is None and _engine_running():
            self._payload = importlib.import_module(PAYLOAD_MODULE)
        return self._payload

    def _on_bootstrapped(self, event: object) -> None:
        event.reject()  # let sgtk_bootstrap and other modes see the event too
        self._load_payload()

    def shot_importer(self, event: object) -> None:
        payload = self._load_payload()
        if payload is None:
            extra_commands.displayFeedback("ShotGrid is still initialising, try again shortly.", 3.0)
            return
        payload.TaskSelectionDialog.show_dialog()


def createMode() -> ShotImporterMode:
    return ShotImporterMode()
