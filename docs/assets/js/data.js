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
  role: "Technical Director", // shown under your name on the home page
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
      cover: {
        src: "assets/media/karmaboy_modelling.mp4",
        poster: "assets/media/karmaboy_modelling_poster.jpg",
        alt: "Karmaboy modelling QC render",
      },
      summary:
        "Tools I built and maintained as Technical Director at UTS Animal Logic Academy, used every day by the studio's artists, from texturing and lighting through to comp and review.",
      role: "Technical Director",
      team: "UTS Animal Logic Academy",
      teamLabel: "Studio",
      builtWith: ["Maya", "Houdini", "Nuke", "Katana", "RV", "USD", "ShotGrid", "Tractor"],
      description:
        "UTS Animal Logic Academy runs as a working studio, where artists make short films on an industry-style pipeline built on Maya, Houdini, Katana, Nuke, RV, USD, ShotGrid and a Tractor render farm. Throughout 2026 I maintained and expanded that pipeline for the artists and leads using it, helped move the studio's rendering from RenderMan to Houdini's Karma, and made the render farm more efficient. Each tool below explains how it works and what it changed for the studio. Open View more for the original brief and a step-by-step.",
      highlight: "Helped move the studio's rendering from RenderMan to Houdini and Karma",
      links: [{ label: "Browse the code", url: ALA_CODE }],
      sectionsLabel: "Tools & Workflows",
      // Each tool: `summary` (what it does and how people use it),
      // `impact` (what changed for the studio), and for "View more": `brief` (what I was asked
      // to build) and `workflow` (step-by-step). Video media (.mp4) gets a playbar to scrub through;
      // give it a `poster` still for its thumbnail.
      tools: [
        {
          id: "karma-lighting-submission",
          name: "Karma Lighting Submission",
          builtWith: ["Tractor", "Houdini", "Nuke"],
          summary:
            "Lighters drop a single Farm Submitter node into their Houdini Solaris scene, pick a shot or tick several, choose which passes to render and how many frames (first, middle and last, every 5th or 10th, a custom range or the full shot), add a comment and press one button. Everything after that happens automatically: versioning, publishing, rendering denoised frames on the farm and setting up the shot for review in Nuke.",
          impact:
            "Rendering, publishing and preparing a shot for review became one button instead of a chain of separate steps, so lighters spend their time lighting rather than managing farm jobs. Quick tests under 10 frames jump to the rush tier for faster feedback, every render reaches ShotGrid already published with a diagnostic ready for dailies, and the farm is shared more fairly because each render only uses the CPU slots it was given.",
          brief:
            "As the studio moved lighting from RenderMan to Houdini's Karma, lighters needed a reliable way to render Karma shots on the Tractor farm that plugged into the existing ShotGrid publishing and Nuke review tools.",
          workflow: [
            "Saves the scene as the shot's next lighting version and publishes it to ShotGrid, so every render can be traced back to the exact file that made it.",
            "Builds a Tractor job with a task for every frame of every pass. Each task exports that frame's USD stage and renders it with Karma, using only the CPU slots Tractor allocated to it.",
            "Skips frames that already exist, so a job that fails partway through can be re-run without re-rendering finished frames.",
            "Publishes each pass to ShotGrid, along with its light group splits, once all of its frames have finished.",
            "Optionally builds a lighting diagnostic in Nuke and a quick bash comp, ready for review as soon as the render completes.",
            "Can tag the renders for Draft Deletion so test renders are easy to clean up later.",
          ],
          code: `${ALA_CODE}/karma_lighting_submission`,
          media: [
            {
              src: "assets/media/direct_submission.mp4",
              poster: "assets/media/direct_submission_poster.jpg",
              alt: "Choosing a shot and passes on the Lighting Farm Submitter node in Houdini Solaris",
            },
            { src: "assets/media/karma_lighting_submission.png", alt: "Lighting Farm Submitter settings" },
          ],
        },
        {
          id: "mari-to-houdini",
          name: "Mari to Houdini Pipeline",
          builtWith: ["Mari", "Houdini"],
          summary:
            "Texture artists export straight from Mari with one menu option: every channel is set up as a 4K, 16-bit ACEScg EXR across all UDIMs and saved to the asset's next versioned material folder. In Houdini, a Texture Importer node finds that published version (or always the latest), lists every texture it found, and creates or updates the matching MaterialX image nodes in the connected materials with a button press.",
          impact:
            "Texture hand-off no longer depends on artists naming files correctly or copying paths between applications. Exports always land in the same versioned place with the same settings, UDIM sets are recognised automatically, and moving a material onto a new texture version is one click instead of re-linking every map, so lookdev keeps pace with texture updates.",
          brief:
            "With lookdev moving into Houdini, the studio needed a way to bring Mari textures into Houdini materials that fitted the existing ALA publishing structure, rather than relying on manual exports and file paths.",
          workflow: [
            "In Mari, the Houdini export option replaces the current object's export list with one EXR per channel (16-bit half, 4K, ACEScg) and points the export dialog at the next material version folder from the ShotGrid templates.",
            "The artist checks the export dialog and exports as normal.",
            "In Houdini, the Texture Importer node reads the asset and version, or 'latest', and builds a parameter for every texture it finds, collapsing UDIM tiles into a single <UDIM> path.",
            "Each texture is assigned to a material from a menu, and can create a new MaterialX image node or update the existing one, either one at a time or all at once.",
          ],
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
          summary:
            "Copy and paste between computers. An artist selects nodes, an asset or an animation, gives it a name and presses Send Copy. Anyone else in the studio can open NetCopy in the same application, find it in a searchable list of recent copies, and paste it straight into their own scene.",
          impact:
            "Sharing part of a scene with someone at another desk went from saving a temporary file, sending them the path and having them import it, to two clicks. TDs can hand fixes to artists in seconds, and artists can share set-ups like lights, shaders and cameras with each other without leaving their scene.",
          brief:
            "Build a quick way to share pieces of a scene between artists' computers that works the same way in every application the studio uses.",
          workflow: [
            "The artist selects what to share, types a name and presses Send Copy. NetCopy saves it to a shared folder, named after the current scene, with a timestamp.",
            "On any other computer, the NetCopy window lists recent copies with the time they were sent, filterable by name and split into pages.",
            "Paste brings the copy into the current scene: Maya imports it, and Houdini pastes the nodes into whichever network the artist is looking at.",
            "If a Maya export fails because of unknown nodes, NetCopy offers to remove them and try again.",
            "Each application only implements export, import and listing on a shared base class, which made it straightforward to add Katana and Nuke.",
          ],
          code: `${ALA_CODE}/netcopy`,
          media: [
            {
              src: "assets/media/netcopy.mp4",
              poster: "assets/media/netcopy_poster.jpg",
              alt: "Sending and pasting a NetCopy between desktops",
            },
            { src: "assets/media/netcopy1.png", alt: "NetCopy interface" },
          ],
        },
        {
          id: "karmaboy",
          name: "Karmaboy",
          builtWith: ["Houdini", "USD"],
          summary:
            "Every modelling, layout or animation publish is rendered in Karma and sent for review automatically. Models go through a QC template with wireframe, grey, ambient occlusion and UV passes alongside high- and low-key lighting in interior and exterior set-ups, while layout and animation publishes get a full Karma render of the shot.",
          impact:
            "Every publish is reviewed rendered the same way, under the same lighting, so problems with geometry, UVs or animation show up in dailies before the work moves downstream. Artists get a proper render of their work without needing to know how to light or render it, and supervisors can compare publishes side by side on equal terms.",
          brief:
            "Give the modelling, layout and animation departments consistent Karma renders of every publish for review, without artists having to set up lighting or render anything themselves.",
          workflow: [
            "When an artist publishes, Karmaboy copies a template scene into a new timestamped archive folder, so every render is kept separately.",
            "It loads the latest version of the modelling or animation render template, so improvements to the template reach every render automatically.",
            "It sets the ShotGrid context from the publish (shot or asset, step, task, artist and version) and creates the next render version folder.",
            "It renders on the Tractor farm and submits the result for review. Shots can also be sent as a direct Tractor job instead of cooking the TOP network.",
            "The modelling QC render template was co-developed.",
          ],
          code: `${ALA_CODE}/karmaboy`,
          media: [
            {
              src: "assets/media/karmaboy_modelling.mp4",
              poster: "assets/media/karmaboy_modelling_poster.jpg",
              alt: "Karmaboy modelling QC render of an asset under four lighting set-ups",
            },
            { src: "assets/media/karmaboy_anim_layout.png", alt: "Karmaboy animation / layout render template in Solaris" },
            { src: "assets/media/karmaboy_modelling.png", alt: "Karmaboy modelling render network in Solaris: import, camera, wireframe, then wireframe, grey, AO and UV render passes" },
            { src: "assets/media/modelling_template_for_qc1.png", alt: "Karmaboy modelling QC render template in Houdini" },
          ],
        },
        {
          id: "comp-jumper",
          name: "Comp Jumper",
          builtWith: ["Nuke", "ShotGrid"],
          summary:
            "Compositors pick another shot in a Nuke panel and their current comp moves onto it: saved as that shot's next WIP version, with every Read node repointed to its latest lighting passes and plates, cameras swapped for its latest camera, and the frame range set from ShotGrid. It finishes with a summary of anything it couldn't repoint.",
          impact:
            "Shots in a sequence often share most of their comp. Instead of rebuilding a script or repointing dozens of Read nodes by hand, compositors carry a finished look across the sequence in one step. Comps stay consistent from shot to shot, and the final report means nothing quietly renders with another shot's passes.",
          brief:
            "Let compositors reuse a finished comp on other shots without rebuilding it or hand-editing every file path.",
          workflow: [
            "The compositor opens the Comp Jumper panel and chooses the target shot.",
            "The script is saved as that shot's next WIP version and the session switches to it.",
            "Every lighting and plate Read node is repointed to the target shot's latest versions.",
            "USD and Alembic cameras are swapped for the target shot's latest camera, and the frame range is set from ShotGrid.",
            "A summary lists any Read nodes that couldn't be repointed, so they can be checked by hand.",
          ],
          code: `${ALA_CODE}/comp_jumper`,
          media: [
            {
              src: "assets/media/comp_jumper.mp4",
              poster: "assets/media/comp_jumper_poster.jpg",
              alt: "Comp Jumper moving a comp to another shot",
            },
          ],
        },
        {
          id: "rv-shot-importer",
          name: "RV Shot/Sequence Importer",
          builtWith: ["RV", "ShotGrid"],
          summary:
            "Inside RV, reviewers choose a department step and task, then either a whole sequence or a hand-picked set of shots, and the latest review renders for all of them load at once.",
          impact:
            "Setting up a review session no longer means finding each shot's latest render and loading it one at a time. A whole sequence is ready to play in a few clicks, always on the latest versions, which keeps dailies moving.",
          brief: "Make it quick to load a sequence's latest renders into RV for review, straight from ShotGrid.",
          workflow: [
            "The reviewer opens the Task Selection dialog from RV's menu.",
            "They choose a step and task, then a sequence or individual shots, with All and None shortcuts.",
            "The tool looks up each shot's latest review renders through ShotGrid and adds them as sources.",
            "It only loads once RV's ShotGrid Toolkit start-up has finished, so it always runs against the studio's pipeline configuration rather than RV's default one.",
          ],
          code: `${ALA_CODE}/rv_plugins`,
          media: [
            {
              src: "assets/media/rv_shot_importer.mp4",
              poster: "assets/media/rv_shot_importer_poster.jpg",
              alt: "Importing a sequence's latest renders from ShotGrid into RV",
            },
          ],
        },
        {
          id: "rv-update-latest",
          name: "RV Update to Latest Version",
          builtWith: ["RV"],
          summary:
            "From RV's ALA Tools menu, reviewers bring the current source, or every loaded source, up to its latest version on disk. It works for both movies and image sequences, such as shot.v003.mov or shot_v003.####.exr.",
          impact:
            "When new renders land during a review, the session is brought up to date in one click instead of being rebuilt. It never points a source at a version with no files on disk, so the session doesn't break on renders that haven't arrived.",
          brief: "Let reviewers pick up new renders mid-session without reloading everything.",
          workflow: [
            "Reads the version number from each source's file name.",
            "Looks for higher versions alongside it on disk and picks the latest one that has files.",
            "Repoints the source and reports how many sources were updated.",
          ],
          code: `${ALA_CODE}/rv_plugins`,
          media: [
            {
              src: "assets/media/rv_update_shot.mp4",
              poster: "assets/media/rv_update_shot_poster.jpg",
              alt: "Updating loaded shots to their latest version in RV",
            },
          ],
        },
        {
          id: "rv-increment-version",
          name: "RV Increment Version",
          builtWith: ["RV"],
          summary:
            "Reviewers step the current source, or all sources, up or down one version with Ctrl+PgUp and Ctrl+PgDown to compare iterations of a shot in place.",
          impact:
            "Comparing a shot with its earlier versions no longer means loading each one as a separate source. Artists and supervisors flick between iterations to see exactly what changed, and missing versions are skipped automatically.",
          brief: "Make it fast to compare versions of the same shot during review.",
          workflow: [
            "Ctrl+PgUp and Ctrl+PgDown step the current source; the ALA Tools menu also steps every source at once.",
            "Versions with no files on disk are skipped, so each step lands on something viewable.",
            "Works with movies and image sequences that follow the studio's versioned naming.",
          ],
          code: `${ALA_CODE}/rv_plugins`,
          media: [
            {
              src: "assets/media/rv_increment_version_up.mp4",
              poster: "assets/media/rv_increment_version_up_poster.jpg",
              alt: "Stepping a shot up a version in RV",
            },
          ],
        },
        {
          id: "focal-point-tracking",
          name: "Focal Point Tracking",
          builtWith: ["Maya"],
          summary:
            "Artists select a camera with depth of field turned on and run the tool. It creates a focus point locator, and the distance from the camera to that locator drives the camera's focus distance, shown in the viewport with a distance measure. Moving the locator onto the subject sets the focus.",
          impact:
            "Focus is set by placing a locator in the scene rather than measuring and typing in distances, which makes depth of field and rack focuses much quicker to block out and adjust.",
          brief: "Give artists a quicker, more visual way to control camera depth of field in Maya.",
          workflow: [
            "Checks that exactly one camera is selected, that it has depth of field on and that it doesn't already have a focus point.",
            "Stores the camera's existing focus distance settings, then links the new locator to it.",
            "Hiding the locator unlinks it temporarily; deleting it removes the whole setup and restores the camera's original focus settings.",
          ],
          code: `${ALA_CODE}/focal_point_tracking`,
          media: [{ src: "assets/media/focal_point_tracker1.png", alt: "Focal point locator driving camera depth of field" }],
        },
        {
          id: "comp-builder-light-groups",
          name: "Comp Builder: Light Groups",
          builtWith: ["Nuke"],
          summary:
            "The studio's comp template now lays out every light group of each character, such as rim, fill and bounce, as its own adjustable branch, so compositors can balance individual lights directly in Nuke.",
          impact:
            "Small lighting changes can be made in comp instead of going back to lighting for a re-render. Compositors make those adjustments themselves in minutes, and lighters get fewer small re-render requests.",
          brief:
            "With Karma renders now split into light groups, extend the existing Comp Builder so compositors could make use of those splits.",
          workflow: [
            "The compositor picks a lighting version in the Comp Builder panel, or locks it to the latest, and constructs the comp.",
            "Each character or element gets its own block, with its light groups laid out as separate branches.",
            "Light groups are published alongside each pass by Karma Lighting Submission, so they are picked up automatically.",
          ],
          media: [{ src: "assets/media/comp_builder_lpe.png", alt: "Comp Builder building per-character light group comps in Nuke" }],
        },
        {
          id: "anim-usd-rollout",
          name: "Animation USD Rollout",
          builtWith: ["Maya", "ShotGrid", "USD"],
          summary:
            "When a rig is republished as USD, the rigger chooses which shots use it, or all of them, and the rig changes are rolled into those shots' USD animation.",
          impact:
            "Rig fixes reach every affected shot without each animator updating and republishing their animation by hand, so shots stay in sync with the latest rig.",
          brief: "A co-developed tool to make sure rig updates reach the animations that depend on them.",
          media: [{ src: "assets/media/anim_usd_rollout1.png", alt: "Choosing the shots to roll a rig update out to" }],
        },
        {
          id: "external-node-validation",
          name: "External Node Validation",
          builtWith: ["Maya", "ShotGrid"],
          summary:
            "A check in the ShotGrid publisher that looks for nodes outside an asset's group that still affect it. If any are found, the Maya scene and its USD, Alembic and OBJ cache publishes fail with a list of issues, unless the artist chooses to allow them.",
          impact:
            "Nodes outside an asset change how it looks in the artist's scene but aren't included when it's exported, so the asset would arrive differently downstream. Catching this at publish time stops broken assets reaching other departments and saves the time spent tracking the problem down later.",
          brief: "Stop assets being published with hidden dependencies on nodes outside the asset.",
          media: [
            { src: "assets/media/external_node_validation1.png", alt: "Publish failing on outside nodes affecting the asset group" },
            { src: "assets/media/external_node_validation2.png", alt: "Publish items flagged by the validation" },
          ],
        },
        {
          id: "geo-sequence-clips",
          name: "Geometry Sequence Clips",
          builtWith: ["Houdini", "USD"],
          summary:
            "An optional way to cache animated geometry to USD as value clips: one small file per frame for the data that changes, plus a topology file and a manifest that are written once and shared by every frame.",
          impact:
            "Data that doesn't change between frames is no longer written again on every frame, which saves disk space on large caches, and clips can be reused instead of being cached again.",
          brief: "Reduce the disk space used by animated USD caches and make animation clips reusable.",
          media: [
            { src: "assets/media/geo_clip_sequence3.png", alt: "Geometry sequence clips written per frame alongside a manifest and topology file" },
            { src: "assets/media/geo_clip_sequence2.png", alt: "Geometry sequence clip settings" },
            { src: "assets/media/geo_clip_sequence1.png", alt: "Geometry sequence clip toggle" },
          ],
        },
        {
          id: "draft-deletion",
          name: "Draft Deletion",
          builtWith: ["Houdini", "ShotGrid"],
          summary:
            "Artists tag renders as disposable when they submit them, with Mark for Draft Deletion on the Farm Submitter. The tag is stored on each publish in ShotGrid, so tagged renders can be found and deleted in bulk later.",
          impact:
            "Test renders no longer sit on the server indefinitely. Artists mark throwaway renders at the moment they make them, and the studio can reclaim that disk space in one pass without anyone guessing which renders are safe to delete.",
          brief:
            "Give artists a way to flag test renders as disposable, so the studio could free up disk space without risking important work.",
          media: [{ src: "assets/media/draft_deletion.png", alt: "Publishes marked for draft deletion in ShotGrid" }],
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
        "A cross-DCC pipeline for a student project that automates folder creation, task assignment, versioning and publishing.",
      role: "Pipeline developer",
      team: "Would You Love Me If I Was a Sheep?",
      teamLabel: "Project",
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
      sectionsLabel: "Functions",
      tools: [
        {
          id: "creation",
          name: "Creation",
          description:
            "Creates assets, sequences, shots and shot tasks from one panel. Each one gets the project's standard folder structure automatically, with the right department steps for its asset type, so every file has a predictable home from day one.",
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/creation_ui.py`,
          media: [],
        },
        {
          id: "assignment",
          name: "Assignment",
          description:
            "Lets production assign assets and shot tasks to artists and toggle their progress. Assignments are stored as shared JSON, giving the whole crew a single source of truth for who owns what.",
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/assignment_ui.py`,
          media: [],
        },
        {
          id: "production",
          name: "Production",
          description:
            "The artist's home base, with My Tasks, Assets and Shots / Sequences views. Artists pick a task, browse every WIP and published version side by side, and open an existing file or start a correctly named new one.",
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/production_ui.py`,
          media: [],
        },
        {
          id: "save",
          name: "Save",
          description:
            "Versioned saving with a live file name preview. Before writing anything, it checks that the scene belongs to a valid asset or shot and actually has unsaved changes, then saves to the next available version (or one the artist picks).",
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/save_ui.py`,
          media: [],
        },
        {
          id: "publish",
          name: "Publish",
          description:
            "Publishes work for review and hand-off to the next department. Maya binary and USD exports are always written, and FBX or OBJ can be added per publish.",
          code: `${PIXIE_CODE}/blob/main/core/pixie_dust_ui/publish_ui.py`,
          media: [],
        },
        {
          id: "import-reference",
          name: "Import / Reference",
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
        "A physics-driven Unreal game made for SnakeJam, shortlisted and shown at the SXSW Sydney Games Festival, where I served as a programmer and level designer.",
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
      cover: { src: "assets/media/maya_material_maker.mp4", poster: "assets/media/maya_material_maker_poster.jpg", alt: "Auto Material Builder building a material from a texture folder in Maya" },
      summary:
        "A Maya tool that turns a folder of properly named texture maps into a finished material, built for the Soda Cuties project.",
      role: "Tool developer",
      team: "The Cuties",
      builtWith: ["Maya"],
      description:
        "Point it at a folder of properly named texture maps and it builds the material in Maya. Each map is matched to the right input by its name, so artists can skip wiring up shading networks by hand and go straight to look development.",
      media: [
        { src: "assets/media/maya_material_maker.mp4", poster: "assets/media/maya_material_maker_poster.jpg", alt: "Auto Material Builder building a material from a texture folder in Maya" },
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
      cover: { src: "assets/media/maya_tools_duplicate_around.mp4", poster: "assets/media/maya_tools_duplicate_around_poster.jpg", alt: "Duplicating a mesh around a point in Maya" },
      summary:
        "A small suite of everyday Maya helpers for modelling and set dressing: filling holes, duplicating around a point, building windows and clotheslines.",
      role: "Developer",
      team: "Personal project",
      builtWith: ["Maya", "PySide"],
      description:
        "A simple suite of modelling and set-dressing tools for Maya 2023 to 2026. Each one can be added to a shelf with a couple of lines of Python, and most come with their own PySide interface.",
      links: [{ label: "View on GitHub", url: MAYA_TOOLS_CODE }],
      tools: [
        {
          id: "auto-fill",
          name: "Auto Fill",
          builtWith: ["Maya"],
          description:
            "Fills the space between two selected edge borders with tris and quads, no matter how different their edge counts are. It uses Maya's Quadrangulate by default, or can connect every vertex on one border to its closest counterpart on the other.",
          code: `${MAYA_TOOLS_CODE}/blob/main/auto_fill.py`,
          media: [{ src: "assets/media/maya_tools_auto_fill.mp4", poster: "assets/media/maya_tools_auto_fill_poster.jpg", alt: "Auto Fill bridging two edge borders with tris and quads" }],
        },
        {
          id: "create-clothesline",
          name: "Create Clothesline",
          builtWith: ["Maya", "PySide"],
          description:
            "Builds a clothesline from a set of textures. Images from the project's sourceimages folder become clothing materials that can be renamed, added in any order, and given their own amount and width. The line's length, wire radius, curvature and clothing order randomisation can all be adjusted.",
          code: `${MAYA_TOOLS_CODE}/tree/main/create_clothesline`,
          media: [{ src: "assets/media/maya_tools_create_clothesline.mp4", poster: "assets/media/maya_tools_create_clothesline_poster.jpg", alt: "Create Clothesline interface building a clothesline of textured clothing" }],
        },
        {
          id: "create-windows",
          name: "Create Windows",
          builtWith: ["Maya", "PySide"],
          description:
            "Select the edge borders of a window and an empty wall on the same mesh, and it creates evenly spaced copies of the window across the wall. Set how many windows go across and up, and choose whether they're connected to the wall or just duplicated.",
          code: `${MAYA_TOOLS_CODE}/tree/main/create_multiple_windows`,
          media: [{ src: "assets/media/maya_tools_create_windows.mp4", poster: "assets/media/maya_tools_create_windows_poster.jpg", alt: "Create Windows filling a wall with evenly spaced windows" }],
        },
        {
          id: "duplicate-around",
          name: "Duplicate Around",
          builtWith: ["Maya", "PySide"],
          description:
            "Duplicates a mesh around a point a set number of times and connects the copies by their edges. Pick two vertices as the connection points, then choose the axis to rotate around, where the centre sits and how many copies to make.",
          code: `${MAYA_TOOLS_CODE}/tree/main/duplicate_around_point`,
          media: [{ src: "assets/media/maya_tools_duplicate_around.mp4", poster: "assets/media/maya_tools_duplicate_around_poster.jpg", alt: "Duplicate Around creating a ring of connected meshes" }],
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
