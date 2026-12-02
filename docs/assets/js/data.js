/*
 * ─────────────────────────────────────────────────────────────────────────────
 *  PORTFOLIO CONTENT
 *  Everything on the site is driven from this file. Edit text, add projects,
 *  add tools or swap images here — no need to touch index.html / main.js.
 *
 *  Images live in docs/assets/media/. Reference them as "assets/media/<file>".
 *
 *  Home page: each project can set `cover: { src, alt, position?, fit? }`, the image its
 *  bar shows on the landing page. position → CSS object-position (e.g. "top left");
 *  fit: "contain" stops diagrams being cropped. Without a cover, the project's first image
 *  (or first tool image) is used; projects with no images at all are left out.
 *  A cover can be an .mp4/.webm (plays muted and looping like a GIF; `poster` is its still).
 *  `summary` is the one-or-two-line description shown on a bar while it's open
 *  (falls back to the first sentence of `description`). `featured: true` makes a project's bar larger.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const REPO = "https://github.com/vicluong/portfolio";
const ALA_CODE = `${REPO}/tree/main/ala_pipeline`;
const PIXIE_CODE = "https://github.com/vicluong/pixie-dust";
const MAYA_TOOLS_CODE = "https://github.com/vicluong/maya-tools";

window.PORTFOLIO = {
  name: "Victor Luong",
  role: "Pipeline Technical Director", // TODO: set the exact role you're applying for
  blurb:
    "Pipeline and tools developer. I maintain, expand and optimise pipelines, and build tools across Maya, Houdini, Nuke, RV, USD, Unreal and more.",
  github: REPO,
  linkedin: "https://www.linkedin.com/in/victor-luong-82479b2b7",
  resume: "assets/media/victor_luong_cv.png", // shown on the Resume page
  resumePdf: "assets/media/victor_luong_cv.pdf", // what the Download button saves

  projects: [
    {
      id: "ala-pipeline",
      featured: true, // shown larger on the home page
      title: "ALA Pipeline",
      category: "Studio Pipeline",
      cover: { src: "assets/media/karmaboy_render.gif", alt: "Karmaboy render sheet with high and low key lighting and AOVs" },
      summary:
        "Tools I built and maintained for the UTS Animal Logic Academy pipeline, from Karma render submission to RV review and Nuke comp tools.",
      builtWith: ["Maya", "Houdini", "Nuke", "Katana", "RV", "USD", "ShotGrid", "Tractor"],
      description:
        "Maintained, expanded upon and optimised the pipeline at UTS Animal Logic Academy. Below are the tools I built or co-built, from render submission and texture transfer to review and validation.",
      links: [{ label: "Browse the code", url: ALA_CODE }],
      codeFallback: ALA_CODE, // "View code" target for tools without their own `code` link
      sectionsLabel: "Tools & Workflows",
      tools: [
        {
          id: "karma-lighting-submission",
          name: "Karma Lighting Submission",
          builtWith: ["Tractor", "Houdini", "Nuke"],
          description:
            "Developed a pipeline between Houdini and Nuke that provides users with various render settings before automatically rendering denoised frames that then connect to Nuke review tools.",
          code: `${ALA_CODE}/karma_lighting_submission`,
          media: [
            { src: "assets/media/direct_submission.gif", alt: "Lighting Farm Submitter node in Houdini Solaris" },
            { src: "assets/media/karma_lighting_submission.png", alt: "Karma Lighting Submission interface" },
          ],
        },
        {
          id: "mari-to-houdini",
          name: "Mari to Houdini Pipeline",
          builtWith: ["Mari", "Houdini"],
          description:
            "Developed a pipeline between Mari and Houdini that streamlines the transfer of textures, automating the process of import and material setup while seamlessly integrating with the current ALA pipeline infrastructure.",
          code: `${ALA_CODE}/mari_to_houdini_pipeline`,
          mediaLayout: "row", // show both images side by side instead of thumbnails
          media: [
            { src: "assets/media/mari_to_houdini_pipeline_preview1.png", alt: "Mari channel export" },
            { src: "assets/media/mari_to_houdini_pipeline_preview2.png", alt: "Houdini texture importer" },
          ],
        },
        {
          id: "netcopy",
          name: "NetCopy",
          builtWith: ["Maya", "Houdini", "Katana", "Nuke"],
          description:
            "Developed a cross-DCC tool that can quickly transfer assets, animations and nodes to other desktops that share the same disk space.",
          code: `${ALA_CODE}/netcopy`,
          media: [{ src: "assets/media/netcopy1.png", alt: "NetCopy interface" }],
        },
        {
          id: "karmaboy",
          name: "Karmaboy",
          builtWith: ["Houdini", "USD"],
          description:
            "Developed an automated procedure that runs when a USD layout or animation is published and fully renders the scene in Karma.",
          code: `${ALA_CODE}/karmaboy`,
          media: [
            { src: "assets/media/karmaboy_render.gif", alt: "Karmaboy render sheet with high and low key lighting and AOVs" },
            { src: "assets/media/karmaboy_anim_layout.png", alt: "Karmaboy animation / layout render template in Solaris" },          ],
        },
        {
          id: "comp-jumper",
          name: "Comp Jumper",
          builtWith: ["Nuke", "ShotGrid"],
          description:
            "Developed a Nuke panel that lets compositors reuse a finished comp on any other shot. It saves the current script as the target shot's next WIP version, repoints every Read node to that shot's latest lighting passes and plates, swaps USD and Alembic cameras to the target shot's latest camera, and sets the frame range from ShotGrid. It ends with a summary of anything that couldn't be repointed.",
          code: `${ALA_CODE}/comp_jumper`,
          media: [{ src: "assets/media/comp_jumper.gif", alt: "Comp Jumper copying a comp to another shot" }],
        },
        {
          id: "rv-shot-importer",
          name: "RV Shot/Sequence Importer",
          builtWith: ["RV", "ShotGrid"],
          description:
            "Developed a ShotGrid-connected importer for RV that loads the latest review renders for a whole sequence or a hand-picked set of shots, for a chosen step and task, all at once. It loads only after RV's ShotGrid Toolkit bootstrap has finished, so it always runs against the correct pipeline core.",
          code: `${ALA_CODE}/rv_plugins`,
          media: [{ src: "assets/media/rv_shot_importer.gif", alt: "Importing a sequence's latest renders from ShotGrid into RV" }],
        },
        {
          id: "rv-update-latest",
          name: "RV Update to Latest Version",
          builtWith: ["RV"],
          description:
            "Developed a tool that repoints the current source, or every loaded source, to its latest version on disk. It works with both movies and image sequences (e.g. shot.v003.mov, shot_v003.####.exr) and only switches once the new version's files actually exist.",
          code: `${ALA_CODE}/rv_plugins`,
          media: [{ src: "assets/media/rv_update_shot.gif", alt: "Updating loaded shots to their latest version in RV" }],
        },
        {
          id: "rv-increment-version",
          name: "RV Increment Version",
          builtWith: ["RV"],
          description:
            "Developed a tool that steps the current source, or all sources, up or down a version (Ctrl+PgUp / Ctrl+PgDown), skipping versions with missing files, so artists can compare iterations without reloading anything.",
          code: `${ALA_CODE}/rv_plugins`,
          media: [{ src: "assets/media/rv_increment_version_up.gif", alt: "Stepping a shot up a version in RV" }],
        },
        {
          id: "focal-point-tracking",
          name: "Focal Point Tracking",
          builtWith: ["Maya"],
          description:
            "Developed a tool that allows for the quick manipulation of the depth of field based on the location of a focal point locator.",
          code: `${ALA_CODE}/focal_point_tracking`,
          media: [{ src: "assets/media/focal_point_tracker1.png", alt: "Focal point locator driving camera depth of field" }],
        },
        {
          id: "comp-builder-light-groups",
          name: "Comp Builder: Light Groups",
          builtWith: ["Nuke"],
          description: "Extended the existing comp builder tool to support the manipulation of light groups.",
          media: [{ src: "assets/media/comp_builder_lpe.png", alt: "Comp Builder building per-character light group comps in Nuke" }],
        },
        {
          id: "anim-usd-rollout",
          name: "Animation USD Rollout",
          builtWith: ["Maya", "ShotGrid", "USD"],
          description:
            "Co-developed a tool that allows for any USD rig publishes to propagate their changes to the relevant USD animations.",
          media: [{ src: "assets/media/anim_usd_rollout1.png", alt: "Animation USD Rollout" }],
        },
        {
          id: "modelling-template-qc",
          name: "Modelling Template for QC",
          builtWith: ["Houdini"],
          description: "Co-developed a modelling template for use in Houdini for QC.",
          media: [{ src: "assets/media/modelling_template_for_qc1.png", alt: "Houdini modelling QC template" }],
        },
        {
          id: "external-node-validation",
          name: "External Node Validation",
          builtWith: ["Maya", "ShotGrid"],
          description:
            "Implemented a validation check that ensures artists don't affect their submissions with external nodes, unless specified otherwise.",
          media: [
            { src: "assets/media/external_node_validation1.png", alt: "External node validation failure" },
            { src: "assets/media/external_node_validation2.png", alt: "External node validation options" },
          ],
        },
        {
          id: "geo-sequence-clips",
          name: "Geometry Sequence Clips",
          builtWith: ["Houdini", "USD"],
          description:
            "Implemented the optional use of geometry sequence clips to save disk space and reuse animation clips.",
          media: [
            { src: "assets/media/geo_clip_sequence3.png", alt: "Geometry sequence clips in a Houdini network" },
            { src: "assets/media/geo_clip_sequence2.png", alt: "Geometry sequence clip settings" },
            { src: "assets/media/geo_clip_sequence1.png", alt: "Geometry sequence clip toggle" },
          ],
        },
        {
          id: "draft-deletion",
          name: "Draft Deletion",
          builtWith: ["Houdini", "ShotGrid"],
          description: "Implemented the ability to tag renders in ShotGrid and then delete them later on.",
          media: [{ src: "assets/media/draft_deletion.png", alt: "Draft deletion tagging in ShotGrid" }],
        },
      ],
    },
    {
      id: "pixie-dust",
      featured: true, // shown larger on the home page
      title: "Pixie Dust",
      category: "Project Pipeline",
      cover: { src: "assets/media/pixie_dust_overview.svg", alt: "Pixie Dust pipeline diagram", fit: "contain" },
      summary:
        "A cross-DCC pipeline for the ALA Friday Short Film that automates folder creation, task assignment, versioning and publishing.",
      role: "Pipeline developer",
      team: "Friday Short Film, UTS Animal Logic Academy 2026",
      builtWith: ["Qt", "Maya", "Houdini", "Katana", "Nuke"],
      description:
        "The production pipeline for the Friday Short Film at UTS Animal Logic Academy. Pixie Dust is one toolset that runs inside each DCC and handles folder creation, task assignment, versioning and publishing. Artists spend their time on shots instead of file management, and production always knows who is working on what.",
      media: [
        {
          src: "assets/media/pixie_dust_overview.svg",
          alt: "Diagram: Pixie Dust runs inside Maya, Houdini and Nuke and moves work through Creation, Assignment, Production, Save, Publish and Import stages backed by a shared project folder",
        },
      ],
      links: [{ label: "View on GitHub", url: PIXIE_CODE }],
      sectionsLabel: "Tools",
      tools: [
        {
          id: "creation",
          name: "Creation",
          builtWith: ["Qt"],
          description:
            "Creates assets, sequences, shots and shot tasks from one panel. Each one gets the project's standard folder structure automatically, with the right department steps for its asset type, so every file has a predictable home from day one.",
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/creation_ui.py`,
          media: [],
        },
        {
          id: "assignment",
          name: "Assignment",
          builtWith: ["Qt"],
          description:
            "Lets production assign assets and shot tasks to artists and toggle their progress. Assignments are stored as shared JSON, giving the whole crew a single source of truth for who owns what.",
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/assignment_ui.py`,
          media: [],
        },
        {
          id: "production",
          name: "Production",
          builtWith: ["Maya", "Houdini", "Nuke"],
          description:
            "The artist's home base, with My Tasks, Assets and Shots / Sequences views. Artists pick a task, browse every WIP and published version side by side, and open an existing file or start a correctly named new one.",
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/production_ui.py`,
          media: [],
        },
        {
          id: "save",
          name: "Save",
          builtWith: ["Maya", "Houdini"],
          description:
            "Versioned saving with a live file name preview. Before writing anything, it checks that the scene belongs to a valid asset or shot and actually has unsaved changes, then saves to the next available version (or one the artist picks).",
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/save_ui.py`,
          media: [],
        },
        {
          id: "publish",
          name: "Publish",
          builtWith: ["Maya", "USD"],
          description:
            "Publishes work for review and hand-off to the next department. Maya binary and USD exports are always written, and FBX or OBJ can be added per publish.",
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/publish_ui.py`,
          media: [],
        },
        {
          id: "import-reference",
          name: "Import / Reference",
          builtWith: ["Maya"],
          description:
            "Browses the latest publishes of any asset and brings them into the current scene, either imported or referenced, so departments always build on approved work.",
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/import_ui.py`,
          media: [],
        },
      ],
    },
    {
      id: "snake-break",
      featured: true, // shown larger on the home page
      title: "Snake Break",
      category: "Game",
      cover: { src: "assets/media/snake_break.mp4", poster: "assets/media/snake_break_station.jpg", alt: "Snake Break gameplay" },
      summary:
        "A physics-driven Unreal game made for SnakeJam, shortlisted and shown at the SXSW Sydney Games Festival. I was a programmer and level designer.",
      role: "Programmer & level designer",
      team: "Kinetic Magic",
      builtWith: ["Unreal Engine"],
      description:
        "Become the Snake King of Woodburr. Drag and launch a floppy, physics-driven snake through fully destructible 3D environments, smash everything in your path and send the townsfolk running. Made for SnakeJam at SXSW Sydney 2025.",
      // highlight: a standout line shown on its own under the description.
      highlight: "Shortlisted and displayed at the SXSW Sydney Games Festival 2025",
      // Main video from the itch.io page. `poster` is the still used wherever a video can't play.
      media: [
        {
          type: "youtube",
          id: "8ycjeARCT6I",
          alt: "Snake Break gameplay walkthrough",
          poster: "assets/media/snake_break_station.jpg",
        },
      ],
      links: [
        { label: "Play on itch.io", url: "https://kinetic-magic.itch.io/snake-break" },
        { label: "Jam entry", url: "https://itch.io/jam/snakejam/rate/3863691" },
      ],
      numbered: false, // no section count or "01 / 04" numbers on its page
      tools: [
        {
          id: "destruction",
          name: "Everything breaks",
          description:
            "Every level is fully destructible. Shelves topple, books scatter and every impact racks up points toward a three-star score, which rewards the most chaotic launches.",
          media: [{ src: "assets/media/snake_break_library.jpg", alt: "Bookshelves collapsing in the library level with score pop-ups" }],
        },
        {
          id: "townsfolk",
          name: "Scare the townsfolk",
          description:
            "The people of Woodburr react to you. Land near them and they panic and run, which turns the population into another target to chase.",
          media: [{ src: "assets/media/snake_break_shopper.jpg", alt: "A supermarket worker about to be scared by the snake" }],
        },
        {
          id: "power-ups",
          name: "Apple power-ups",
          description:
            "Four apple power-ups change how each launch plays out, from explosive impacts to scare apples that make your scares stronger, so players have to plan their next turn.",
          media: [{ src: "assets/media/snake_break_powerup.jpg", alt: "Explosive power-up active next to a scare apple" }],
        },
        {
          id: "levels",
          name: "Ten levels",
          description:
            "Ten levels across different environments and play styles, from train platforms and libraries to supermarkets and warehouses, each with a limited number of turns.",
          media: [{ src: "assets/media/snake_break_warehouse.jpg", alt: "Warehouse level with racking and a forklift" }],
        },
      ],
    },
    {
      id: "maya-material-maker",
      title: "Maya Material Maker",
      category: "Tool",
      cover: { src: "assets/media/maya_material_maker.gif", alt: "Auto Material Builder building a material from a texture folder in Maya" },
      summary:
        "A Maya tool that turns a folder of properly named texture maps into a finished material, built for an ALA student's project.",
      role: "Tool developer",
      team: "Built for an ALA student's project",
      builtWith: ["Maya"],
      description:
        "Point it at a folder of properly named texture maps and it builds the material in Maya. Each map is matched to the right input by its name, so artists can skip wiring up shading networks by hand and go straight to look development.",
      media: [
        { src: "assets/media/maya_material_maker.gif", alt: "Auto Material Builder building a material from a texture folder in Maya" },
        {
          src: "assets/media/maya_material_maker_overview.svg",
          alt: "Diagram: texture maps named BaseColor, Roughness, Metalness, Normal and Height are matched by name and connected to a Maya material",
        },
      ],
      links: [{ label: "View on GitHub", url: "https://github.com/vicluong/maya-auto-material-builder" }],
      tools: [],
    },
    {
      id: "maya-tool-suite",
      title: "Simple Maya Tool Suite",
      category: "Tool Suite",
      cover: { src: "assets/media/maya_tools_duplicate_around.gif", alt: "Duplicating a mesh around a point in Maya" },
      summary:
        "A small suite of everyday Maya helpers for modelling and set dressing: filling holes, duplicating around a point, building windows and clotheslines.",
      role: "Developer",
      team: "Personal project",
      builtWith: ["Maya", "PySide"],
      description:
        "A simple suite of modelling and set-dressing tools for Maya 2023 to 2026. Each one can be added to a shelf with a couple of lines of Python, and most come with their own PySide interface.",
      links: [{ label: "View on GitHub", url: MAYA_TOOLS_CODE }],
      codeFallback: MAYA_TOOLS_CODE,
      tools: [
        {
          id: "auto-fill",
          name: "Auto Fill",
          builtWith: ["Maya"],
          description:
            "Fills the space between two selected edge borders with tris and quads, no matter how different their edge counts are. It uses Maya's Quadrangulate by default, or can connect every vertex on one border to its closest counterpart on the other.",
          code: `${MAYA_TOOLS_CODE}/blob/main/auto_fill.py`,
          media: [{ src: "assets/media/maya_tools_auto_fill.gif", alt: "Auto Fill bridging two edge borders with tris and quads" }],
        },
        {
          id: "create-clothesline",
          name: "Create Clothesline",
          builtWith: ["Maya", "PySide"],
          description:
            "Builds a clothesline from a set of textures. Images from the project's sourceimages folder become clothing materials that can be renamed, added in any order, and given their own amount and width. The line's length, wire radius, curvature and clothing order randomisation can all be adjusted.",
          code: `${MAYA_TOOLS_CODE}/tree/main/create_clothesline`,
          media: [{ src: "assets/media/maya_tools_create_clothesline.gif", alt: "Create Clothesline interface building a clothesline of textured clothing" }],
        },
        {
          id: "create-windows",
          name: "Create Windows",
          builtWith: ["Maya", "PySide"],
          description:
            "Select the edge borders of a window and an empty wall on the same mesh, and it creates evenly spaced copies of the window across the wall. Set how many windows go across and up, and choose whether they're connected to the wall or just duplicated.",
          code: `${MAYA_TOOLS_CODE}/tree/main/create_multiple_windows`,
          media: [{ src: "assets/media/maya_tools_create_windows.gif", alt: "Create Windows filling a wall with evenly spaced windows" }],
        },
        {
          id: "duplicate-around",
          name: "Duplicate Around",
          builtWith: ["Maya", "PySide"],
          description:
            "Duplicates a mesh around a point a set number of times and connects the copies by their edges. Pick two vertices as the connection points, then choose the axis to rotate around, where the centre sits and how many copies to make.",
          code: `${MAYA_TOOLS_CODE}/tree/main/duplicate_around_point`,
          media: [{ src: "assets/media/maya_tools_duplicate_around.gif", alt: "Duplicate Around creating a ring of connected meshes" }],
        },
        {
          id: "reload-modules",
          name: "Reload Modules",
          description:
            "Reloads every Python module in a folder, by default the one the script lives in, so tool changes can be tested in Maya without restarting it.",
          code: `${MAYA_TOOLS_CODE}/blob/main/reload_modules.py`,
          media: [],
        },
      ],
    },
  ],
};
