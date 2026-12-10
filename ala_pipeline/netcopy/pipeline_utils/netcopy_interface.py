"""Entry point for opening NetCopy in a DCC."""

from pathlib import Path

from pipeline_utils.netcopy_abstract import NetCopy
from pipeline_utils.netcopy_config import NetCopyConfig
from pipeline_utils.netcopy_ui import NetCopyDialog


class NetCopyInterface:
    """Interface for NetCopy operations."""
    storage_path = Path("/mnt/ala/mav/2026/jobs/s126/library/netcopy/")

    def __init__(self, dcc: str) -> None:
        """Loads the NetCopy implementation for a DCC.

        Args:
            dcc: The DCC name, e.g. "maya".

        Raises:
            ValueError: If the DCC isn't supported.
        """
        self._config = NetCopyConfig(
            storage_path = self.storage_path
        )

        dcc_key = dcc.lower()
        self._netcopy = self._get_netcopy(dcc_key)

        if not self._netcopy:
            raise ModuleNotFoundError("The specificed DCC could not be imported properly.")

    def create_ui(self) -> None:
        """Shows the NetCopy dialog."""
        NetCopyDialog.show_dialog(self._netcopy, self._config.storage_path)

    def _get_netcopy(self, dcc: str) -> NetCopy:
        """Gets the NetCopy implementation for a DCC.

        Args:
            dcc: The lowercase DCC name.

        Returns:
            The implementation.

        Raises:
            ValueError: If the DCC isn't supported.
        """
        if dcc == "maya":
            from  maya_pipeline.ala_tools.netcopy_maya import MayaNetCopy
            return MayaNetCopy()
        elif dcc == "houdini":
            from houdini_pipeline.houdini_tools.netcopy_houdini import HoudiniNetCopy
            return HoudiniNetCopy()
        elif dcc == "nuke":
            from nuke_pipeline.netcopy_nuke import NukeNetCopy
            return NukeNetCopy()
        elif dcc == "katana":
            from katana_pipeline.ALA_Utils.NetcopyKatana import KatanaNetCopy
            return KatanaNetCopy()
        else:
            raise ValueError(f"DCC '{dcc}' is not supported by NetCopy.")
