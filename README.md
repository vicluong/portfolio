# Portfolio
## Table of Contents
- [ALA Pipeline](#ala-pipeline)
  - [Karma Lighting Submission](#karma-lighting-submission)
  - [Mari to Houdini Pipeline](#mari-to-houdini-pipeline)
  - [NetCopy](#netcopy)
- [Collaborative Projects](#collaborative-projects)
  - [Pixie Dust](#pixie-dust)
  - [Snake Break](#snake-break)
  - [Maya Material Maker](#maya-material-maker)
- [Personal Projects](#personal-projects)
  - [Simple Maya Tool Suite](#simple-maya-tool-suite)

## ALA Pipeline
Tools I built and maintained as Technical Director at UTS Animal Logic Academy, used every day by the studio's artists, from texturing and lighting through to comp and review.

UTS Animal Logic Academy runs as a working studio, where artists make short films on an industry-style pipeline built on Maya, Houdini, Katana, Nuke, RV, USD, ShotGrid and a Tractor render farm. Throughout 2026 I maintained and expanded that pipeline for the artists and leads using it, helped move the studio's rendering from RenderMan to Houdini's Karma, and made the render farm more efficient. Notable tools are listed below; the full list is in the ala_pipeline folder.

https://github.com/vicluong/portfolio/tree/main/ala_pipeline

### Notable Implementations

#### Karma Lighting Submission

**Built with:** Tractor, Houdini, Nuke

Lighters drop a Farm Submitter node into their Solaris context, pick one or more shots, choose the passes and frame range, and press one button. Versioning, publishing, rendering denoised frames on the farm and setting up the shot for review in Nuke all happen automatically. A Slack variant exists that reports failed frames as they happen, so lighters know straight away.

**Impact:** Rendering, publishing and preparing a shot for review became one button instead of a chain of separate steps, so lighters spend their time lighting rather than managing farm jobs. Every render reaches ShotGrid already published with optional bash comp and diagnostic ready for dailies.

<p align="center">
  <img src="docs/assets/media/karma_lighting_submission.png" width="50%" alt="Karma Lighting Submission">
  <br>
  <img src="docs/assets/media/direct_submission.gif" width="40%" alt="Karma Lighting Submission - Farm Submitter node">
</p>

---

#### Mari to Houdini Pipeline

**Built with:** Mari, Houdini

Texture artists export from Mari with one menu option to create the latest material folder of an asset where every channel is saved as an EXR. In Houdini, a Texture Importer node finds a specified version (defaulting to latest) and creates or updates the matching MaterialX image nodes with a button press.

**Impact:** Texture hand-off no longer depends on artists naming files correctly or copying paths between applications. Exports always land in the same versioned place with the same settings, UDIM sets are recognised automatically, and moving a material onto a new texture version is one click instead of re-linking every map, so lookdev keeps pace with texture updates.

<div align="center" style="display: flex; justify-content: center; align-items: center;">
  <img src="docs/assets/media/mari_to_houdini_pipeline_preview1.png" width="55%" alt="Mari to Houdini Pipeline - Preview 1">
  <img src="docs/assets/media/mari_to_houdini_pipeline_preview2.png" width="40%" alt="Mari to Houdini Pipeline - Preview 2">
</div>

---

#### NetCopy

**Built with:** Maya, Houdini, Katana, Nuke

Copy and paste between computers. An artist selects nodes, an asset or an animation, gives it a name and presses Send Copy. Anyone else in the studio can open NetCopy in the same application, find it in a searchable list of recent copies, and paste it straight into their own scene.

**Impact:** Sharing part of a scene with someone at another desk can now be done near instantaneously all without leaving their scene.

<p align="center">
  <img src="docs/assets/media/netcopy1.png" width="50%" alt="NetCopy">
</p>

---

## Collaborative Projects

### Pixie Dust

**Built with:** Maya, Houdini, Katana, Nuke

Developed a full pipeline for a project that fully accommodates automated file allocation, versioning and publishing.

https://github.com/vicluong/pixie-dust

<!-- Images -->

---

### Snake Break

**Built with:** Unreal

Served as game programmer and level designer for a game created for the SXSW 2025 Game Jam. The game was shortlisted and displayed at the SXSW Sydney Games Festival.

https://itch.io/jam/snakejam/rate/3863691

<p align="center">
  <img src="docs/assets/media/snake_break.gif" width="60%" alt="Snake Break gameplay">
</p>

---

### Maya Material Maker

**Built with:** Maya

Developed a tool that, given a folder with various properly named texture maps, creates a material in Maya. Created for an ALA student's project.

https://github.com/vicluong/maya-auto-material-builder

<p align="center">
  <img src="docs/assets/media/maya_material_maker.gif" width="60%" alt="Auto Material Builder building a material from a texture folder in Maya">
</p>

---

## Personal Projects

### Simple Maya Tool Suite

**Built with:** Maya

A simple suite of tools for use in Maya. Some examples include quick module reloading, mesh duplication around a point and auto fill.

https://github.com/vicluong/maya-tools

<!-- Images / GIF -->
