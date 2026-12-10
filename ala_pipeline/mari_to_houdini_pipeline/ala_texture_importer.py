"""Imports published Mari textures into Houdini materials.

Builds parameters on the texture importer node for each texture in a published
material version, with buttons to create or update mtlximage nodes in the
materials of the connected material library.
"""

from pathlib import Path
from typing import Optional
import re
import hou
import sgtk

from houdini_pipeline import shotgun


def update_textures(kwargs: Optional[dict] = None) -> None:
    """Rebuilds the node's texture parameters from its version and asset.

    Args:
        kwargs: The callback kwargs holding the node, or None to use the
            current node.
    """
    if kwargs == None:
        node = hou.pwd()
    else:
        node = kwargs['node']
        
    args = {}
    args['version'] = node.parm("version").eval()
    args['asset'] = node.parm("asset").eval()
    args['asset_type'] = node.parm("asset_type").unexpandedString()
    
    texture_paths_info, version_folder, version = get_texture_paths(**args)
    build_texture_parameters(node, texture_paths_info, version_folder, version)

def get_texture_paths(
        version: str = None, 
        asset: str = None, 
        asset_type: str = None
    ) -> tuple[list[tuple[str, str]], Path, str]:

    """Finds the textures of a published material version.

    Args:
        version: The version number, or "latest".
        asset: The asset name, or None for the context's asset.
        asset_type: The asset type, or None for the context's.

    Returns:
        The (parm-safe name, path) of each texture sorted by path, with UDIM
        files collapsed into one <UDIM> path, plus the version folder and
        version string.

    Raises:
        RuntimeError: If no ShotGrid engine is running.
        FileNotFoundError: If the version folder doesn't exist.
    """
    
    tk = shotgun.get_tk()

    engine = sgtk.platform.current_engine()
    if engine is None:
        raise RuntimeError("No ShotGrid engine running - launch Mari from ShotGrid.")

    texture_template = tk.templates['mari_publish_texture_export_root']
    fields = engine.context.as_template_fields(texture_template)

    if asset:
        fields["Asset"] = asset
    if asset_type:
        fields["asset_type"] = asset_type

    if version == "latest":
        matching_paths = tk.paths_from_template(texture_template, fields, skip_keys=["version", "material_name"])

        versions = []

        for path in matching_paths:
            path_fields = texture_template.get_fields(path)
            versions.append(path_fields["version"])

        chosen_version = f"{max(versions):03d}"
    else:
        chosen_version = f"{version:03d}"

    asset_task_template = tk.templates['publish_asset_task_root']
    version_folder = Path(asset_task_template.apply_fields(fields)) / "material" / f"v{chosen_version}"

    if not version_folder.exists():
            raise FileNotFoundError("Folder does not exist with the given files.")

    target_extensions = [".exr", ".jpeg", ".jpg", ".png"]

    texture_paths = set()
    
    for file in version_folder.rglob("*"):
        if file.is_file() and file.suffix.lower() in target_extensions:
            texture_paths.add(get_udim_file(file))
    
    texture_paths_info = []
    for texture_path in texture_paths:
        name = str(texture_path.relative_to(version_folder))
        # name = str(texture_path.name)
        filtered_name = re.sub(r'[/\\ ><()]', '_', name)
        texture_paths_info.append((filtered_name, str(texture_path)))
    
    texture_paths_info = sorted(texture_paths_info, key=lambda x: x[1])
        
    return texture_paths_info, version_folder, chosen_version

def get_udim_file(filepath: Path) -> Path:
    """Replaces the UDIM number in a texture path with <UDIM>.

    Args:
        filepath: The texture file.

    Returns:
        The path with <UDIM> in place of its first number of 4 or more digits,
        or the path unchanged if it has none.
    """
    
    filename = filepath.name
    parent_folder = filepath.parent
    
    udim_pattern = re.compile(r'(?<!\d)(\d{4,})(?!\d)')
    
    match = udim_pattern.search(filename)
    
    if match:
        udim_name = udim_pattern.sub("<UDIM>", filename)
        udim_path = parent_folder / udim_name
        return udim_path
        
    return filepath
def build_texture_parameters(node: hou.Node, texture_paths_info: list[tuple[str, str]], 
                             version_folder: Path, version: str) -> None:
    """Rebuilds the node's Textures List folder.

    Adds a material menu and buttons to create or update every texture at once,
    then a path, material menu and buttons per texture. Shows a message instead
    if the node's input isn't one material library.

    Args:
        node: The texture importer node.
        texture_paths_info: The (name, path) of each texture.
        version_folder: The version folder of the textures.
        version: The version string.
    """
    if  len(node.inputs()) != 1 or node.inputs()[0].type().name() != "materiallibrary":
        hou.ui.displayMessage("Connect the input of the texture importer to a single material library node.", title="Input Error")
        return
    
    ptg = node.parmTemplateGroup()
    folder_name = "textures_list"
    
    version_str = str(version)

    existing_folder = ptg.find(folder_name)
    if existing_folder:
        ptg.remove(folder_name)

    folder = hou.FolderParmTemplate(folder_name, "Textures List")
    
    material_nodes = get_input_material_nodes(node)
    materials = [m.name() for m in material_nodes]
    
    update_all_dropdown_parm = hou.MenuParmTemplate(
            name=f"update_all_dropdown",
            label="Material",
            menu_items=materials,
            menu_labels=materials,
            # default_value=0
    )
    # update_all_dropdown_parm.setJoinWithNext(True)
    
    place_all_textures_to_current_version_parm_callback_script = (
        f"import hou; from houdini_pipeline import ala_texture_importer; "
        f"node = kwargs['node']; "
        f"material = node.parm(f'update_all_dropdown').evalAsString(); "
        f"ala_texture_importer.place_all_textures({texture_paths_info}, material, node);"
        f"hou.ui.displayMessage("
        f"f'Created / Updated all primary textures for the material, {{material}}, to version: {version_str}', "
        f"title='Created / Updated Primary Textures'"
        f")"
    )
    place_all_textures_to_material_parm = hou.ButtonParmTemplate(
        name=f"place_all_textures_to_material_btn",
        label="Create / Update All Primary Textures in the Selected Material",
        script_callback=place_all_textures_to_current_version_parm_callback_script,
        script_callback_language=hou.scriptLanguage.Python
    )
    
    update_all_textures_to_current_version_parm_callback_script = (
        f"import hou; from houdini_pipeline import ala_texture_importer; "
        f"node = kwargs['node']; "
        f"material = node.parm(f'update_all_dropdown').evalAsString(); "
        f"ala_texture_importer.update_all_textures({texture_paths_info}, material, node);"
        f"hou.ui.displayMessage("
        f"f'Updated ALL textures for the material, {{material}}, to version: {version_str}.', "
        f"title='Update All Textures'"
        f")"
    )
    update_all_textures_to_current_version_parm = hou.ButtonParmTemplate(
        name=f"update_all_textures_to_current_version_btn",
        label="Update All Listed Textures to Current Version",
        script_callback=update_all_textures_to_current_version_parm_callback_script,
        script_callback_language=hou.scriptLanguage.Python
    )
    
    sep1_parm = hou.SeparatorParmTemplate("separator1")
    
    folder.addParmTemplate(update_all_dropdown_parm)
    folder.addParmTemplate(place_all_textures_to_material_parm)
    folder.addParmTemplate(update_all_textures_to_current_version_parm)
    folder.addParmTemplate(sep1_parm)
        
    for i, texture_path_info in enumerate(texture_paths_info):
        tex_id = f"tex_{i}"

        path_parm = hou.StringParmTemplate(
            name=f"{tex_id}_path",
            label=f"Texture {i+1}",
            num_components=1,
            default_value=(texture_path_info[0],)
        )
        # path_parm.setJoinWithNext(True)

        dropdown_parm = hou.MenuParmTemplate(
            name=f"{tex_id}_type",
            label="Material",
            menu_items=materials,
            menu_labels=materials,
            # default_value=0
        )
        # dropdown_parm.setJoinWithNext(True)
        
        main_btn_callback_script = (
            f"import hou; from houdini_pipeline import ala_texture_importer; "
            f"node = kwargs['node']; "
            f"material = node.parm(f'{tex_id}_type').evalAsString(); "
            f"ala_texture_importer.create_texture({texture_path_info}, material, node, False);"
            f"hou.ui.displayMessage("
            f"f'Created / Updated primary node, {texture_path_info[0]}, for the material, {{material}}, to version: {version_str}.', "
            f"title='Created / Updated Primary Node'"
            f")"
        )
        primary_btn_parm = hou.ButtonParmTemplate(
            name=f"{tex_id}_main_btn",
            label="Create / Update Primary Node",
            script_callback=main_btn_callback_script,
            script_callback_language=hou.scriptLanguage.Python
        )
        primary_btn_parm.setJoinWithNext(True)
        
        create_additional_btn_callback_script = (
            f"import hou; from houdini_pipeline import ala_texture_importer; "
            f"node = kwargs['node']; "
            f"material = node.parm(f'{tex_id}_type').evalAsString(); "
            f"ala_texture_importer.create_texture({texture_path_info}, material, node, True);"
            f"hou.ui.displayMessage("
            f"f'Created additional node of texture, {texture_path_info[0]}, for the material, {{material}}, to version: {version_str}.', "
            f"title='Created / Additional Node'"
            f")"
        )
        create_additional_btn_parm = hou.ButtonParmTemplate(
            name=f"{tex_id}_create_additional_btn",
            label="Create Additional Nodes",
            script_callback=create_additional_btn_callback_script,
            script_callback_language=hou.scriptLanguage.Python
        )

        sep_parm = hou.SeparatorParmTemplate(f"{tex_id}_separator")
        
        folder.addParmTemplate(path_parm)
        folder.addParmTemplate(dropdown_parm)
        folder.addParmTemplate(primary_btn_parm)
        folder.addParmTemplate(create_additional_btn_parm)
        folder.addParmTemplate(sep_parm)
        
    # sep2_parm = hou.SeparatorParmTemplate("separator2")

    open_folder_callback_script = (
        f"import os; "
        f"os.system('xdg-open \"{version_folder}\"')"
    )
    open_folder_parm = hou.ButtonParmTemplate(
        name=f"open_folder_btn",
        label="Open Folder of Current Version",
        script_callback=open_folder_callback_script,
        script_callback_language=hou.scriptLanguage.Python
    )
    
    # folder.addParmTemplate(sep2_parm)
    folder.addParmTemplate(open_folder_parm)
    
    ptg.append(folder)
    node.setParmTemplateGroup(ptg)

def get_input_material_nodes(node: hou.Node) -> list[hou.Node]:
    """Gets the material subnets of the node's input material library.

    Args:
        node: The texture importer node.

    Returns:
        The material nodes.
    """
    input = node.inputs()[0]
    
    material_nodes = [c for c in input.children() if c.type().name() == "subnet"]
    
    return material_nodes
    
def create_texture(texture_path_info: tuple[str, str], material: str, node: hou.Node,
                   additional: bool) -> None:
    """Creates or updates a texture's mtlximage node in a material.

    Args:
        texture_path_info: The texture's (name, path).
        material: The material node name.
        node: The texture importer node.
        additional: Whether to always create a new node instead of updating the
            existing one.
    """
    material_node = node.inputs()[0].node(material)
    
    if additional or not material_node.node(texture_path_info[0]):
        mtlx_image_node = material_node.createNode("mtlximage", texture_path_info[0])
    else:
        mtlx_image_node = material_node.node(texture_path_info[0])
    mtlx_image_node.parm("file").set(str(texture_path_info[1]))
    
def place_all_textures(texture_paths_info: list[tuple[str, str]], material: str,
                       node: hou.Node) -> None:
    """Creates or updates mtlximage nodes for every texture in a material.

    Args:
        texture_paths_info: The (name, path) of each texture.
        material: The material node name.
        node: The texture importer node.
    """
    for texture_path_info in texture_paths_info:
        create_texture(texture_path_info, material, node, False)
    
def update_all_textures(texture_paths_info: list[tuple[str, str]], material: str,
                        node: hou.Node) -> None:
    """Updates every texture node in a material to the current version.

    Matches nodes whose name starts with a texture's name.

    Args:
        texture_paths_info: The (name, path) of each texture.
        material: The material node name.
        node: The texture importer node.
    """
    material_node = node.inputs()[0].node(material)
    children_nodes = material_node.children()

    for texture_path_info in texture_paths_info:
        for children_node in children_nodes:
            if children_node.name().startswith(texture_path_info[0]):
                children_node.parm("file").set(str(texture_path_info[1]))
                