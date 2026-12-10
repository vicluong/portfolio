"""Base class each DCC implements for NetCopy.

NetCopy shares copies of nodes or selections through a shared folder.
"""

from pathlib import Path
from abc import ABC, abstractmethod

try:
    from PySide6 import QtWidgets
except ImportError:
    from PySide2 import QtWidgets


class NetCopy(ABC):
    """Interface each DCC implements to share netcopies."""
    @abstractmethod
    def export_selection(self, export_name: str, storage_path: Path) -> bool:
        """Exports the current selection as a netcopy.

        Args:
            export_name: The name of the copy.
            storage_path: The netcopy folder.

        Returns:
            True if the export succeeded.
        """
        pass

    @abstractmethod
    def import_copy(self, import_path: Path) -> bool:
        """Imports a netcopy into the current scene.

        Args:
            import_path: The netcopy file.

        Returns:
            True if the import succeeded.
        """
        pass

    @abstractmethod
    def get_all_copies(self, storage_path: Path) -> dict[Path, str]:
        """Gets the netcopies for this DCC.

        Args:
            storage_path: The netcopy folder.

        Returns:
            Each copy's path mapped to its modified time, newest first.
        """
        pass

    @abstractmethod
    def get_main_window(self) -> QtWidgets.QWidget:
        """Gets the DCC's main window.

        Returns:
            The main window, used as the dialog's parent.
        """
        pass
