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
 *  (falls back to the first sentence of `description`). `featured: true` colours a project blue.
 *  `accent: true` gives a project its own colour.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const REPO = 'https://github.com/vicluong/portfolio';
const ALA_CODE = `${REPO}/tree/main/ala_pipeline`;
const PIXIE_CODE = 'https://github.com/vicluong/pixie-dust';
const MAYA_TOOLS_CODE = 'https://github.com/vicluong/maya-tools';

window.PORTFOLIO = {
  name: 'Victor Luong',
  role: 'Technical Director', // shown under your name on the home page
  blurb:
    'Pipeline and tools developer. I maintain, expand and optimise pipelines, and build tools across Maya, Houdini, Nuke, RV, USD, Unreal and more.',
  github: REPO,
  linkedin: 'https://www.linkedin.com/in/victor-luong-82479b2b7',
  resume: 'assets/media/victor_luong_cv.png', // shown on the Resume page
  resumePdf: 'assets/media/victor_luong_cv.pdf', // what the Download button saves

  projects: [
    {
      id: 'ala-pipeline',
      featured: true, // blue on the home page and Work tabs
      title: 'ALA Pipeline',
      category: 'Studio Pipeline',
      cover: {
        src: 'assets/media/karmaboy_modelling.mp4',
        poster: 'assets/media/karmaboy_modelling_poster.jpg',
        alt: 'Karmaboy modelling QC render',
      },
      summary:
        "Tools I built and maintained as Technical Director at UTS Animal Logic Academy, used every day by the studio's artists, from texturing and lighting through to comp and review.",
      role: 'Technical Director',
      team: 'UTS Animal Logic Academy',
      teamLabel: 'Studio',
      builtWith: [
        'Maya',
        'Houdini',
        'Nuke',
        'Katana',
        'RV',
        'USD',
        'ShotGrid',
        'Tractor',
      ],
      description:
        "UTS Animal Logic Academy runs as a working studio, where artists make short films on an industry-style pipeline built on Maya, Houdini, Katana, Nuke, RV, USD, ShotGrid and a Tractor render farm. Throughout 2026 I maintained and expanded that pipeline for the artists and leads using it, helped move the studio's rendering from RenderMan to Houdini's Karma, and made the render farm more efficient. Each tool below explains how it works and what it changed for the studio.",
      links: [{ label: 'Browse the code', url: ALA_CODE }],
      sectionsLabel: 'Tools & Workflows',
      // Each tool: `summary` (what it does and how people use it) and `impact` (what changed
      // for the studio). Video media (.mp4) gets a playbar to scrub through; give it a `poster` still.
      tools: [
        {
          id: 'karma-lighting-submission',
          name: 'Karma Lighting Submission',
          builtWith: ['Tractor', 'Houdini', 'Nuke'],
          summary:
            'Lighters drop a Farm Submitter node into their Solaris context, pick one or more shots, choose the passes and frame range, and press one button. Versioning, publishing, rendering denoised frames on the farm and setting up the shot for review in Nuke all happen automatically. A Slack variant exists that reports failed frames as they happen, so lighters know straight away.',
          impact:
            'Rendering, publishing and preparing a shot for review became one button instead of a chain of separate steps, so lighters spend their time lighting rather than managing farm jobs. Every render reaches ShotGrid already published with optional bash comp and diagnostic ready for dailies.',
          code: `${ALA_CODE}/karma_lighting_submission`,
          media: [
            {
              src: 'assets/media/karma_lighting_submission.mp4',
              poster: 'assets/media/karma_lighting_submission_poster.jpg',
              alt: 'Submitting a shot from the Lighting Farm Submitter and watching the jobs run on the Tractor farm',
            },
            {
              src: 'assets/media/direct_submission.mp4',
              poster: 'assets/media/direct_submission_poster.jpg',
              alt: 'Choosing a shot and passes on the Lighting Farm Submitter node in Houdini Solaris',
            },
            {
              src: 'assets/media/karma_lighting_submission.png',
              alt: 'Lighting Farm Submitter settings',
            },
          ],
        },
        {
          id: 'mari-to-houdini',
          name: 'Mari to Houdini Pipeline',
          builtWith: ['Mari', 'Houdini'],
          summary:
            'Texture artists export from Mari with one menu option to create the latest material folder of an asset where every channel is saved as an EXR. In Houdini, a Texture Importer node finds a specified version (defaulting to latest) and creates or updates the matching MaterialX image nodes with a button press.',
          impact:
            'Texture hand-off no longer depends on artists naming files correctly or copying paths between applications. Exports always land in the same versioned place with the same settings, UDIM sets are recognised automatically, and moving a material onto a new texture version is one click instead of re-linking every map, so lookdev keeps pace with texture updates.',
          code: `${ALA_CODE}/mari_to_houdini_pipeline`,
          media: [
            {
              src: 'assets/media/texture_importer.gif',
              alt: 'ALA Texture Importer node loading the latest texture version into a Solaris material library in Houdini',
            },
            {
              src: 'assets/media/mari_to_houdini_pipeline_preview1.png',
              alt: 'Mari channel export',
            },
            {
              src: 'assets/media/mari_to_houdini_pipeline_preview2.png',
              alt: 'Houdini texture importer',
            },
          ],
        },
        {
          id: 'netcopy',
          name: 'NetCopy',
          builtWith: ['Maya', 'Houdini', 'Katana', 'Nuke'],
          summary:
            'Copy and paste between computers. An artist selects nodes, an asset or an animation, gives it a name and presses Send Copy. Anyone else in the studio can open NetCopy in the same application, find it in a searchable list of recent copies, and paste it straight into their own scene.',
          impact:
            'Sharing part of a scene with someone at another desk can now be done near instantaneously all without leaving their scene.',
          code: `${ALA_CODE}/netcopy`,
          media: [
            {
              src: 'assets/media/netcopy_main.gif',
              alt: 'Sending a NetCopy from one Maya session and pasting it into another',
            },
            {
              src: 'assets/media/netcopy.mp4',
              poster: 'assets/media/netcopy_poster.jpg',
              alt: 'Sending and pasting a NetCopy between desktops',
            },
            { src: 'assets/media/netcopy1.png', alt: 'NetCopy interface' },
          ],
        },
        {
          id: 'karmaboy',
          name: 'Karmaboy',
          builtWith: ['Houdini', 'USD'],
          summary:
            'Every modelling, layout or animation publish is rendered in Karma and sent for review automatically. Models go through a QC template with wireframe, grey, ambient occlusion and UV passes, while layout and animation publishes get a full Karma render of the shot.',
          impact:
            'Every publish is rendered the same way, under the same lighting, so problems with geometry, UVs or animation show up in dailies before the work moves downstream. Supervisors can easily compare these automated renders within ShotGrid.',
          code: `${ALA_CODE}/karmaboy`,
          media: [
            {
              src: 'assets/media/karmaboy_modelling.mp4',
              poster: 'assets/media/karmaboy_modelling_poster.jpg',
              alt: 'Karmaboy modelling QC render of an asset under four lighting set-ups',
            },
            {
              src: 'assets/media/karmaboy_anim_layout.png',
              alt: 'Karmaboy animation / layout render template in Solaris',
            },
            {
              src: 'assets/media/karmaboy_modelling.png',
              alt: 'Karmaboy modelling render network in Solaris: import, camera, wireframe, then wireframe, grey, AO and UV render passes',
            },
            {
              src: 'assets/media/modelling_template_for_qc1.png',
              alt: 'Karmaboy modelling QC render template in Houdini',
            },
          ],
        },
        {
          id: 'comp-jumper',
          name: 'Comp Jumper',
          builtWith: ['Nuke', 'ShotGrid'],
          summary:
            "Compositors pick another shot in a Nuke panel and their current comp moves onto it. It's saved as that shot's next WIP version, with every Read node repointed to its latest lighting passes and plates, cameras swapped for its latest camera, and the frame range set from ShotGrid. It finishes with a summary of anything it couldn't repoint.",
          impact:
            "Shots in a sequence can often share most of their comp so instead of rebuilding a script or repointing dozens of Read nodes by hand, compositors carry a finished look across the sequence in one step. Comps stay consistent from shot to shot, and the summary means nothing quietly renders with another shot's passes.",
          code: `${ALA_CODE}/comp_jumper`,
          media: [
            {
              src: 'assets/media/comp_jumper.mp4',
              poster: 'assets/media/comp_jumper_poster.jpg',
              alt: 'Comp Jumper moving a comp to another shot',
            },
          ],
        },
        {
          id: 'rv-shot-importer',
          name: 'RV Shot/Sequence Importer',
          builtWith: ['RV', 'ShotGrid'],
          summary:
            'Inside RV, reviewers choose a department step and task, then either a whole sequence or a hand-picked set of shots, and the latest review renders for all of them load at once.',
          impact:
            "Setting up a review session no longer means finding each shot's latest render and loading it one at a time. A whole sequence is ready to play in a few clicks, always on the latest versions, which keeps dailies moving.",
          code: `${ALA_CODE}/rv_plugins`,
          media: [
            {
              src: 'assets/media/rv_shot_importer.mp4',
              poster: 'assets/media/rv_shot_importer_poster.jpg',
              alt: "Importing a sequence's latest renders from ShotGrid into RV",
            },
          ],
        },
        {
          id: 'rv-update-latest',
          name: 'RV Update to Latest Version',
          builtWith: ['RV'],
          summary:
            "From RV's ALA Tools menu, reviewers bring the current source, or every loaded source, up to its latest version on disk. It works for both movies and image sequences, such as shot.v003.mov or shot_v003.####.exr.",
          impact:
            "When new renders land during a review, the session is brought up to date in one click instead of being rebuilt. It never points a source at a version with no files on disk, so the session doesn't break on renders that haven't arrived.",
          code: `${ALA_CODE}/rv_plugins`,
          media: [
            {
              src: 'assets/media/rv_update_shot.mp4',
              poster: 'assets/media/rv_update_shot_poster.jpg',
              alt: 'Updating loaded shots to their latest version in RV',
            },
          ],
        },
        {
          id: 'rv-increment-version',
          name: 'RV Increment Version',
          builtWith: ['RV'],
          summary:
            'Reviewers step the current source, or all sources, up or down one version to compare iterations of a shot in place.',
          impact:
            'Comparing a shot with its earlier versions no longer means loading each one as a separate source. Artists and supervisors flick between iterations to see exactly what changed, and missing versions are skipped automatically.',
          code: `${ALA_CODE}/rv_plugins`,
          media: [
            {
              src: 'assets/media/rv_increment_version_up.mp4',
              poster: 'assets/media/rv_increment_version_up_poster.jpg',
              alt: 'Stepping a shot up a version in RV',
            },
          ],
        },
        {
          id: 'focal-point-tracking',
          name: 'Focal Point Tracking',
          builtWith: ['Maya'],
          summary:
            "Artists select a camera with depth of field turned on and run the tool. It creates a focus point locator, and the distance from the camera to that locator drives the camera's focus distance, shown in the viewport with a distance measure. Moving the locator onto the subject sets the focus.",
          impact:
            'Focus is set by placing a locator in the scene rather than measuring and typing in distances, which makes depth of field and rack focuses much quicker to block out and adjust.',
          code: `${ALA_CODE}/focal_point_tracking`,
          media: [
            {
              src: 'assets/media/focus_point_tool.mp4',
              poster: 'assets/media/focus_point_tool_poster.jpg',
              alt: 'Moving the focal point locator to shift the camera depth of field live in the viewport',
            },
            {
              src: 'assets/media/focal_point_tracker1.png',
              alt: 'Focal point locator driving camera depth of field',
            },
          ],
        },
        {
          id: 'comp-builder-light-groups',
          name: 'Comp Builder: Light Groups',
          builtWith: ['Nuke'],
          summary:
            "The studio's comp template now lays out every light group of each character, such as rim, fill and bounce, as its own adjustable branch, so compositors can balance individual lights directly in Nuke.",
          impact:
            'Small lighting changes can be made in comp instead of going back to lighting for a re-render. Compositors make those adjustments themselves in minutes, and lighters get fewer small re-render requests.',
          media: [
            {
              src: 'assets/media/comp_builder_lpe.png',
              alt: 'Comp Builder building per-character light group comps in Nuke',
            },
          ],
        },
        {
          id: 'anim-usd-rollout',
          name: 'Animation USD Rollout',
          builtWith: ['Maya', 'ShotGrid', 'USD'],
          summary:
            "When a rig is republished as USD, the lead chooses a selection of shots and the rig changes are rolled into those shots' USD animation.",
          impact:
            'Rig fixes reach every affected shot without each animator updating and republishing their animation by hand, so shots stay in sync with the latest rig.',
          media: [
            {
              src: 'assets/media/anim_usd_rollout1.png',
              alt: 'Choosing the shots to roll a rig update out to',
            },
          ],
        },
        {
          id: 'external-node-validation',
          name: 'External Node Validation',
          builtWith: ['Maya', 'ShotGrid'],
          summary:
            "A check in the ShotGrid publisher that looks for nodes outside an asset's group that still affect it. If any are found, the publish fails.",
          impact:
            "Nodes outside an asset change how it looks in the artist's scene but aren't included when it's exported, so the asset would arrive differently downstream. Catching this at publish time stops broken assets reaching other departments and saves the time spent tracking the problem down later.",
          media: [
            {
              src: 'assets/media/external_node_validation1.png',
              alt: 'Publish failing on outside nodes affecting the asset group',
            },
            {
              src: 'assets/media/external_node_validation2.png',
              alt: 'Publish items flagged by the validation',
            },
          ],
        },
        {
          id: 'geo-sequence-clips',
          name: 'Geometry Sequence Clips',
          builtWith: ['Houdini', 'USD'],
          summary:
            'Introduced an optional way to cache animated geometry to USD as value clips rather than one large USD file.',
          impact:
            "Data that doesn't change between frames is no longer written again on every frame, which saves disk space on large caches, and clips can be reused instead of being cached again.",
          media: [
            {
              src: 'assets/media/geo_clip_sequence3.png',
              alt: 'Geometry sequence clips written per frame alongside a manifest and topology file',
            },
            {
              src: 'assets/media/geo_clip_sequence2.png',
              alt: 'Geometry sequence clip settings',
            },
            {
              src: 'assets/media/geo_clip_sequence1.png',
              alt: 'Geometry sequence clip toggle',
            },
          ],
        },
      ],
    },
    {
      id: 'pixie-dust',
      accent: true, // its own colour on the home page and Work tabs
      title: 'Pixie Dust',
      category: 'Project Pipeline',
      cover: {
        src: 'assets/media/pixie_dust_overview.svg',
        alt: 'Pixie Dust pipeline diagram',
        fit: 'contain',
      },
      summary:
        'A cross-DCC pipeline for a student project that automates folder creation, task assignment, versioning and publishing.',
      role: 'Pipeline developer',
      team: 'Would You Love Me If I Was a Sheep?',
      teamLabel: 'Project',
      builtWith: ['Qt', 'Maya', 'Houdini', 'Katana', 'Nuke'],
      description:
        'The production pipeline for the Friday Short Film at UTS Animal Logic Academy. Pixie Dust is one toolset that runs inside each DCC and handles folder creation, task assignment, versioning and publishing. Artists spend their time on shots instead of file management, and production always knows who is working on what.',
      media: [
        {
          src: 'assets/media/pixie_dust_overview.svg',
          alt: 'Diagram: Pixie Dust runs inside Maya, Houdini and Nuke and moves work through Creation, Assignment, Production, Save, Publish and Import stages backed by a shared project folder',
        },
      ],
      links: [{ label: 'View on GitHub', url: PIXIE_CODE }],
      sectionsLabel: 'Functions',
      tools: [
        {
          id: 'creation',
          name: 'Creation',
          description:
            "Creates assets, sequences, shots and shot tasks from one panel. Each one gets the project's standard folder structure automatically, with the right department steps for its asset type, so every file has a predictable home from day one.",
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/creation_ui.py`,
          media: [],
        },
        {
          id: 'assignment',
          name: 'Assignment',
          description:
            'Lets production assign assets and shot tasks to artists and toggle their progress. Assignments are stored as shared JSON, giving the whole crew a single source of truth for who owns what.',
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/assignment_ui.py`,
          media: [],
        },
        {
          id: 'production',
          name: 'Production',
          description:
            "The artist's home base, with My Tasks, Assets and Shots / Sequences views. Artists pick a task, browse every WIP and published version side by side, and open an existing file or start a correctly named new one.",
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/production_ui.py`,
          media: [],
        },
        {
          id: 'save',
          name: 'Save',
          description:
            'Versioned saving with a live file name preview. Before writing anything, it checks that the scene belongs to a valid asset or shot and actually has unsaved changes, then saves to the next available version (or one the artist picks).',
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/save_ui.py`,
          media: [],
        },
        {
          id: 'publish',
          name: 'Publish',
          description:
            'Publishes work for review and hand-off to the next department. Maya binary and USD exports are always written, and FBX or OBJ can be added per publish.',
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/publish_ui.py`,
          media: [],
        },
        {
          id: 'import-reference',
          name: 'Import / Reference',
          description:
            'Browses the latest publishes of any asset and brings them into the current scene, either imported or referenced, so departments always build on approved work.',
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/import_ui.py`,
          media: [],
        },
      ],
    },
    {
      id: 'snake-break',
      accent: true, // its own colour on the home page and Work tabs
      title: 'Snake Break',
      category: 'Game',
      cover: {
        src: 'assets/media/snake_break.mp4',
        poster: 'assets/media/snake_break_station.jpg',
        alt: 'Snake Break gameplay',
      },
      summary:
        'A physics-driven Unreal game made for SnakeJam, shortlisted and shown at the SXSW Sydney Games Festival, where I served as a programmer and level designer.',
      role: 'Programmer & level designer',
      team: 'Kinetic Magic',
      builtWith: ['Unreal Engine'],
      description:
        'Become the Snake King of Woodburr. Drag and launch a floppy, physics-driven snake through fully destructible 3D environments, smash everything in your path and send the townsfolk running. Made for SnakeJam at SXSW Sydney 2025.',
      // highlight: a standout line shown on its own under the description.
      highlight:
        'Shortlisted and displayed at the SXSW Sydney Games Festival 2025',
      // Main video from the itch.io page. `poster` is the still used wherever a video can't play.
      media: [
        {
          type: 'youtube',
          id: '8ycjeARCT6I',
          alt: 'Snake Break gameplay walkthrough',
          poster: 'assets/media/snake_break_station.jpg',
        },
      ],
      links: [
        {
          label: 'Play on itch.io',
          url: 'https://kinetic-magic.itch.io/snake-break',
        },
        {
          label: 'Jam entry',
          url: 'https://itch.io/jam/snakejam/rate/3863691',
        },
      ],
      numbered: false, // no section count or "01 / 04" numbers on its page
      tools: [
        {
          id: 'destruction',
          name: 'Everything breaks',
          description:
            'Every level is fully destructible. Shelves topple, books scatter and every impact racks up points toward a three-star score, which rewards the most chaotic launches.',
          media: [
            {
              src: 'assets/media/snake_break_library.jpg',
              alt: 'Bookshelves collapsing in the library level with score pop-ups',
            },
          ],
        },
        {
          id: 'townsfolk',
          name: 'Scare the townsfolk',
          description:
            'The people of Woodburr react to you. Land near them and they panic and run, which turns the population into another target to chase.',
          media: [
            {
              src: 'assets/media/snake_break_shopper.jpg',
              alt: 'A supermarket worker about to be scared by the snake',
            },
          ],
        },
        {
          id: 'power-ups',
          name: 'Apple power-ups',
          description:
            'Four apple power-ups change how each launch plays out, from explosive impacts to scare apples that make your scares stronger, so players have to plan their next turn.',
          media: [
            {
              src: 'assets/media/snake_break_powerup.jpg',
              alt: 'Explosive power-up active next to a scare apple',
            },
          ],
        },
        {
          id: 'levels',
          name: 'Ten levels',
          description:
            'Ten levels across different environments and play styles, from train platforms and libraries to supermarkets and warehouses, each with a limited number of turns.',
          media: [
            {
              src: 'assets/media/snake_break_warehouse.jpg',
              alt: 'Warehouse level with racking and a forklift',
            },
          ],
        },
      ],
    },
    {
      id: 'maya-material-maker',
      title: 'Maya Material Maker',
      category: 'Tool',
      cover: {
        src: 'assets/media/maya_material_maker.mp4',
        poster: 'assets/media/maya_material_maker_poster.jpg',
        alt: 'Auto Material Builder building a material from a texture folder in Maya',
      },
      summary:
        'A Maya tool that turns a folder of properly named texture maps into a finished material, built for the Soda Cuties project.',
      role: 'Tool developer',
      team: 'The Cuties',
      teamUrl: 'https://www.instagram.com/soda.cuties',
      builtWith: ['Maya'],
      description:
        'Point it at a folder of properly named texture maps and it builds the material in Maya. Each map is matched to the right input by its name, so artists can skip wiring up shading networks by hand and go straight to look development.',
      media: [
        {
          src: 'assets/media/maya_material_maker.mp4',
          poster: 'assets/media/maya_material_maker_poster.jpg',
          alt: 'Auto Material Builder building a material from a texture folder in Maya',
        },
        {
          src: 'assets/media/maya_material_maker_overview.svg',
          alt: 'Diagram: texture maps named BaseColor, Roughness, Metalness, Normal and Height are matched by name and connected to a Maya material',
        },
      ],
      links: [
        {
          label: 'View on GitHub',
          url: 'https://github.com/vicluong/maya-auto-material-builder',
        },
      ],
      tools: [],
    },
    {
      id: 'maya-tool-suite',
      title: 'Simple Maya Tool Suite',
      category: 'Tool Suite',
      cover: {
        src: 'assets/media/maya_tools_duplicate_around.mp4',
        poster: 'assets/media/maya_tools_duplicate_around_poster.jpg',
        alt: 'Duplicating a mesh around a point in Maya',
      },
      summary:
        'A small suite of everyday Maya helpers for modelling and set dressing: filling holes, duplicating around a point, building windows and clotheslines.',
      role: 'Developer',
      team: 'Personal project',
      builtWith: ['Maya', 'PySide'],
      description:
        'A simple suite of modelling and set-dressing tools for Maya 2023 to 2026. Each one can be added to a shelf with a couple of lines of Python, and most come with their own PySide interface.',
      links: [{ label: 'View on GitHub', url: MAYA_TOOLS_CODE }],
      tools: [
        {
          id: 'auto-fill',
          name: 'Auto Fill',
          builtWith: ['Maya'],
          description:
            "Fills the space between two selected edge borders with tris and quads, no matter how different their edge counts are. It uses Maya's Quadrangulate by default, or can connect every vertex on one border to its closest counterpart on the other.",
          code: `${MAYA_TOOLS_CODE}/blob/main/auto_fill.py`,
          media: [
            {
              src: 'assets/media/maya_tools_auto_fill.mp4',
              poster: 'assets/media/maya_tools_auto_fill_poster.jpg',
              alt: 'Auto Fill bridging two edge borders with tris and quads',
            },
          ],
        },
        {
          id: 'create-clothesline',
          name: 'Create Clothesline',
          builtWith: ['Maya', 'PySide'],
          description:
            "Builds a clothesline from a set of textures. Images from the project's sourceimages folder become clothing materials that can be renamed, added in any order, and given their own amount and width. The line's length, wire radius, curvature and clothing order randomisation can all be adjusted.",
          code: `${MAYA_TOOLS_CODE}/tree/main/create_clothesline`,
          media: [
            {
              src: 'assets/media/maya_tools_create_clothesline.mp4',
              poster: 'assets/media/maya_tools_create_clothesline_poster.jpg',
              alt: 'Create Clothesline interface building a clothesline of textured clothing',
            },
          ],
        },
        {
          id: 'create-windows',
          name: 'Create Windows',
          builtWith: ['Maya', 'PySide'],
          description:
            "Select the edge borders of a window and an empty wall on the same mesh, and it creates evenly spaced copies of the window across the wall. Set how many windows go across and up, and choose whether they're connected to the wall or just duplicated.",
          code: `${MAYA_TOOLS_CODE}/tree/main/create_multiple_windows`,
          media: [
            {
              src: 'assets/media/maya_tools_create_windows.mp4',
              poster: 'assets/media/maya_tools_create_windows_poster.jpg',
              alt: 'Create Windows filling a wall with evenly spaced windows',
            },
          ],
        },
        {
          id: 'duplicate-around',
          name: 'Duplicate Around',
          builtWith: ['Maya', 'PySide'],
          description:
            'Duplicates a mesh around a point a set number of times and connects the copies by their edges. Pick two vertices as the connection points, then choose the axis to rotate around, where the centre sits and how many copies to make.',
          code: `${MAYA_TOOLS_CODE}/tree/main/duplicate_around_point`,
          media: [
            {
              src: 'assets/media/maya_tools_duplicate_around.mp4',
              poster: 'assets/media/maya_tools_duplicate_around_poster.jpg',
              alt: 'Duplicate Around creating a ring of connected meshes',
            },
          ],
        },
        {
          id: 'reload-modules',
          name: 'Reload Modules',
          description:
            'Reloads every Python module in a folder, by default the one the script lives in, so tool changes can be tested in Maya without restarting it.',
          code: `${MAYA_TOOLS_CODE}/blob/main/reload_modules.py`,
          media: [],
        },
      ],
    },
  ],
};
