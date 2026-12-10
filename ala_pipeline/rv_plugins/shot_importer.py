"""ALA Shot Importer payload for RV.

Imported by shot_importer_mode.py only after RV's tk-rv bootstrap has finished,
so the module-level `sgtk` below is the final (ALA) core rather than the core
RV imported before swapping. Do not import this module earlier.
"""

import re
from pathlib import Path
from typing import Optional, Union

import sgtk  # noqa: F401  (bound here so callers can check core identity)
import shotgun_utils

from rv import commands, extra_commands, qtutils

try:
    from PySide6 import QtCore, QtWidgets
except ImportError:
    from PySide2 import QtCore, QtWidgets


def rv_main_window() -> Optional[QtWidgets.QMainWindow]:
    """Gets RV's session window.

    Returns:
        The window, or None if it isn't available.
    """
    try:
        return qtutils.sessionWindow()
    except Exception:
        return None

class TaskSelectionDialog(QtWidgets.QDialog):
    """Dialog that adds a step/task's latest review EXRs as sources.

    Sources come from a whole sequence or the chosen shots.
    """
    dlg_instance = None
 
    # Emitted when the user hits Apply, carries the selection dict
    selection_made = QtCore.Signal(dict)
 
    @classmethod
    def show_dialog(cls) -> "TaskSelectionDialog":
        """Shows a new dialog, closing any open one.

        Returns:
            The dialog.
        """
        if cls.dlg_instance:
            cls.dlg_instance.close()
            cls.dlg_instance.deleteLater()
 
        cls.dlg_instance = TaskSelectionDialog()
        cls.dlg_instance.show()
        return cls.dlg_instance
 
    def __init__(self, parent: Optional[QtWidgets.QWidget] = None) -> None:
        """Gathers the sequences and shots and builds the UI.

        Args:
            parent: The parent widget, or None for RV's session window.
        """
        super(TaskSelectionDialog, self).__init__(parent or rv_main_window())

        self.gather_path_info()

        self.setWindowTitle("Task Selection")
        self.resize(400, 300)

        self.SHOT_COLUMNS = 3
 
        self.build_ui()
        self.populate_sequences()
        self.populate_shots()
        self.populate_tasks()

    def gather_path_info(self) -> None:
        """Gets the project's sequences and shots from ShotGrid.

        Also sets the tasks for each step.
        """
        project_id = shotgun_utils.get_project_id()
        project_code = shotgun_utils.get_project_code()
        sg = shotgun_utils.get_tk_from_code(project_code).shotgun

        project = {"type": "Project", "id": project_id}

        sequences_shots = {}

        sg_sequences = sg.find(
            "Sequence",
            [["project", "is", project]],
            ["id", "code"]
        )

        for sg_sequence in sg_sequences:
            sg_shots = sg.find(
                "Shot",
                [
                    ["project", "is", project],
                    ["sg_sequence", "is", sg_sequence],
                ],
                ["id", "code"],
            )

            sg_shots_code = [shot["code"] for shot in sg_shots]

            sequences_shots[sg_sequence["code"]] = sg_shots_code

        self.sequences_shots = sequences_shots

        self.step_tasks = {
            "comp": ["comp"],
            "light": ["lighting", "qcRender"],
        }
 
    def build_ui(self) -> None:
        """Creates the dialog's widgets and layout."""
        layout = QtWidgets.QVBoxLayout(self)
 
        main_label = QtWidgets.QLabel("Select target:")
        font = main_label.font()
        font.setBold(True)
        main_label.setFont(font)
        layout.addWidget(main_label)
 
        # Sequence / Shot toggle
        mode_layout = QtWidgets.QHBoxLayout()
        self.sequence_rb = QtWidgets.QRadioButton("Sequence")
        self.shot_rb = QtWidgets.QRadioButton("Shot")
        self.sequence_rb.setChecked(True)
 
        self.mode_group = QtWidgets.QButtonGroup(self)
        self.mode_group.addButton(self.sequence_rb)
        self.mode_group.addButton(self.shot_rb)
 
        mode_layout.addWidget(self.sequence_rb)
        mode_layout.addWidget(self.shot_rb)
        mode_layout.addStretch()
        layout.addLayout(mode_layout)
 
        self.sequence_rb.toggled.connect(self.populate_shots)
 
        # Form
        form = QtWidgets.QFormLayout()
 
        self.sequence_label = QtWidgets.QLabel("Sequence")
        self.sequence_combo = QtWidgets.QComboBox()
        form.addRow(self.sequence_label, self.sequence_combo)

        self.sequence_combo.currentTextChanged.connect(self.populate_shots)
 
        self.shot_label = QtWidgets.QLabel("Shots")
        self.shot_label.setAlignment(QtCore.Qt.AlignTop)

        self.shot_container = QtWidgets.QWidget()
        shot_container_layout = QtWidgets.QVBoxLayout(self.shot_container)
        shot_container_layout.setContentsMargins(0, 0, 0, 0)

        btn_row = QtWidgets.QHBoxLayout()
        all_btn = QtWidgets.QPushButton("All")
        none_btn = QtWidgets.QPushButton("None")
        all_btn.clicked.connect(lambda: self.set_all_shots(True))
        none_btn.clicked.connect(lambda: self.set_all_shots(False))
        btn_row.addWidget(all_btn)
        btn_row.addWidget(none_btn)
        btn_row.addStretch()
        shot_container_layout.addLayout(btn_row)

        self.shot_checkboxes = []
        self.shot_grid_widget = QtWidgets.QWidget()
        self.shot_grid = QtWidgets.QGridLayout(self.shot_grid_widget)
        self.shot_grid.setAlignment(QtCore.Qt.AlignTop | QtCore.Qt.AlignLeft)

        self.shot_scroll = QtWidgets.QScrollArea()
        self.shot_scroll.setWidgetResizable(True)
        self.shot_scroll.setMinimumHeight(150)
        self.shot_scroll.setWidget(self.shot_grid_widget)
        shot_container_layout.addWidget(self.shot_scroll)

        form.addRow(self.shot_label, self.shot_container)

        self.step_combo = QtWidgets.QComboBox()
        self.step_combo.addItems(self.step_tasks.keys())
        form.addRow("Step", self.step_combo)

        self.step_combo.currentTextChanged.connect(self.populate_tasks)
 
        self.task_combo = QtWidgets.QComboBox()
        form.addRow("Task", self.task_combo)

        layout.addLayout(form)
        layout.addStretch()
 
        apply_btn = QtWidgets.QPushButton("Apply")
        apply_btn.clicked.connect(self.apply_selection)
        layout.addWidget(apply_btn)

    def populate_sequences(self) -> None:
        """Fills the sequence combo with the project's sequences."""
        self.sequence_combo.clear()
        self.sequence_combo.addItems(sorted(self.sequences_shots.keys()))

    def populate_shots(self, *args: object) -> None:
        """Rebuilds the shot checkboxes for the current sequence.

        The checkboxes are only shown in shot mode.

        Args:
            *args: Ignored signal arguments.
        """
        self.shot_checkboxes = []
        while self.shot_grid.count():
            item = self.shot_grid.takeAt(0)
            widget = item.widget()
            if widget:
                widget.deleteLater()

        shots = sorted(self.sequences_shots.get(self.sequence_combo.currentText(), []))
        for i, shot in enumerate(shots):
            cb = QtWidgets.QCheckBox(shot)
            row, col = divmod(i, self.SHOT_COLUMNS)
            self.shot_grid.addWidget(cb, row, col)
            self.shot_checkboxes.append(cb)

        is_shot = self.shot_rb.isChecked()
        self.shot_label.setVisible(is_shot)
        self.shot_container.setVisible(is_shot)

    def set_all_shots(self, checked: bool) -> None:
        """Checks or unchecks every shot checkbox.

        Args:
            checked: Whether to check them.
        """
        for cb in self.shot_checkboxes:
            cb.setChecked(checked)
    
    def populate_tasks(self, *args: object) -> None:
        """Fills the task combo with the current step's tasks.

        Args:
            *args: Ignored signal arguments.
        """
        tasks = self.step_tasks[self.step_combo.currentText()]
 
        self.task_combo.clear()
        self.task_combo.addItems(tasks)
 
    def get_selection(self) -> dict[str, Union[str, list[str]]]:
        """Gets the current selection.

        Returns:
            The type ("shot" or "sequence"), sequence, checked shots, step and
            task.
        """
        is_shot = self.shot_rb.isChecked()

        return {
            "type": "shot" if is_shot else "sequence",
            "sequence": self.sequence_combo.currentText(),
            "shots": [cb.text() for cb in self.shot_checkboxes if cb.isChecked()] if is_shot else [],
            "step": self.step_combo.currentText(),
            "task": self.task_combo.currentText(),
        }

    def apply_selection(self) -> None:
        """Emits the selection and adds its sources.

        Shows a message instead if no shots are checked in shot mode.
        """
        selection = self.get_selection()

        if selection["type"] == "shot" and not selection["shots"]:
            extra_commands.displayFeedback("No shots selected.", 3.0)
            return

        self.selection_made.emit(selection)
        add_sources(
            selection["type"],
            selection["sequence"],
            selection["shots"],
            selection["step"],
            selection["task"],
        )

def add_sources(type: str, sequence: str, shots: list[str], step: str, task: str) -> None:
    """Adds the latest review EXRs of a step/task as sources.

    Args:
        type: "shot" to use shots, or "sequence" for every shot in the
            sequence.
        sequence: The sequence code.
        shots: The shot codes, used in shot mode.
        step: The pipeline step.
        task: The task.
    """
    tk = shotgun_utils.get_tk()

    if type == "shot":
        review_template = tk.templates["publish_shot_task_review_root"]

        all_sources = []
        for shot in shots:
            fields = {
                "Shot": shot,
                "Sequence": sequence,
                "Step": step,
                "Task": task,
            }

            review_root_path = review_template.apply_fields(fields)
            latest_version_dir = get_latest_version_dir(review_root_path)
            if latest_version_dir is None:
                print(f"No versions found: {review_root_path}")
                continue
            exr_dir = Path(review_root_path) / latest_version_dir / "exr"

            all_sources.extend(str(p) for p in sorted(exr_dir.glob("*.exr")))

        if all_sources:
            commands.addSources(all_sources)
        else:
            extra_commands.displayFeedback("No sources found.", 3.0)
    else:
        project_id = shotgun_utils.get_project_id()
        project = {"type": "Project", "id": project_id}
        sg = tk.shotgun

        sg_sequence = sg.find_one(
            "Sequence",
            [
                ["project", "is", project],
                ["code", "is", sequence],
            ],
            ["id", "code"],
        )

        sg_shots = sg.find(
            "Shot",
            [
                ["project", "is", project],
                ["sg_sequence", "is", sg_sequence],
            ],
            ["id", "code"],
        )

        all_sources = []
        for sg_shot in sg_shots:
            fields = {}
            fields['Sequence'] = sequence
            fields['Shot'] = sg_shot["code"]
            fields['Step'] = step
            fields['Task'] = task

            review_template = "publish_shot_task_review_root"
            template_path = tk.templates[review_template]
            review_root_path = template_path.apply_fields(fields)

            latest_version_dir = get_latest_version_dir(review_root_path)

            if latest_version_dir is None:
                print(f"No versions found: {review_root_path}")
                continue

            latest_version_dir_path = Path(review_root_path) / latest_version_dir / "exr" 
            exrs = [str(p) for p in latest_version_dir_path.glob("*.exr")]

            if exrs:
                all_sources.extend(exrs)

        commands.addSources(all_sources)

def get_latest_version_dir(parent_dir: Union[str, Path]) -> Optional[Path]:
    """Finds the highest v### folder in a folder.

    Args:
        parent_dir: The folder to search.

    Returns:
        The folder, or None if there isn't one.
    """
    dirs = [p for p in Path(parent_dir).iterdir()
            if p.is_dir() and re.fullmatch(r"v\d+", p.name)]
    return max(dirs, key=lambda p: int(p.name[1:]), default=None)
