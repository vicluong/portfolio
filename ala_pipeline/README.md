# ALA Pipeline

Tools I built and maintained as Technical Director at UTS Animal Logic Academy, used every day by the studio's artists, from texturing and lighting through to comp and review.

UTS Animal Logic Academy runs as a working studio, where artists make short films on an industry-style pipeline built on Maya, Houdini, Katana, Nuke, RV, USD, ShotGrid and a Tractor render farm. Throughout 2026 I maintained and expanded that pipeline for the artists and leads using it, helped move the studio's rendering from RenderMan to Houdini's Karma, and made the render farm more efficient. Each tool below explains how it works and what it changed for the studio.

## Table of Contents
- [Karma Lighting Submission](#karma-lighting-submission)
- [Mari to Houdini Pipeline](#mari-to-houdini-pipeline)
- [NetCopy](#netcopy)
- [Karmaboy](#karmaboy)
- [Comp Jumper](#comp-jumper)
- [RV Shot/Sequence Importer](#rv-shotsequence-importer)
- [RV Update to Latest Version](#rv-update-to-latest-version)
- [RV Increment Version](#rv-increment-version)
- [Focal Point Tracking](#focal-point-tracking)
- [Comp Builder: Light Groups](#comp-builder-light-groups)
- [Animation USD Rollout](#animation-usd-rollout)
- [External Node Validation](#external-node-validation)
- [Geometry Sequence Clips](#geometry-sequence-clips)


## Karma Lighting Submission

**Built with:** Tractor, Houdini, Nuke

Lighters drop a Farm Submitter node into their Solaris context, pick one or more shots, choose the passes and frame range, and press one button. Versioning, publishing, rendering denoised frames on the farm and setting up the shot for review in Nuke all happen automatically. A Slack variant exists that reports failed frames as they happen, so lighters know straight away.

**Impact:** Rendering, publishing and preparing a shot for review became one button instead of a chain of separate steps, so lighters spend their time lighting rather than managing farm jobs. Every render reaches ShotGrid already published with optional bash comp and diagnostic ready for dailies.

<p align="center">
  <img src="../docs/assets/media/karma_lighting_submission.png" width="60%" alt="Karma Lighting Submission">
  <br>
  <img src="../docs/assets/media/direct_submission.gif" width="45%" alt="Karma Lighting Submission - Farm Submitter node">
</p>

---

## Mari to Houdini Pipeline

**Built with:** Mari, Houdini

Texture artists export from Mari with one menu option to create the latest material folder of an asset where every channel is saved as an EXR. In Houdini, a Texture Importer node finds a specified version (defaulting to latest) and creates or updates the matching MaterialX image nodes with a button press.

**Impact:** Texture hand-off no longer depends on artists naming files correctly or copying paths between applications. Exports always land in the same versioned place with the same settings, UDIM sets are recognised automatically, and moving a material onto a new texture version is one click instead of re-linking every map, so lookdev keeps pace with texture updates.

<p align="center">
  <img src="../docs/assets/media/mari_to_houdini_pipeline_preview1.png" width="60%" alt="Mari to Houdini Pipeline - Preview 1">
  <img src="../docs/assets/media/mari_to_houdini_pipeline_preview2.png" width="30%" alt="Mari to Houdini Pipeline - Preview 2">
</p>

---

## NetCopy

**Built with:** Maya, Houdini, Katana, Nuke

Copy and paste between computers. An artist selects nodes, an asset or an animation, gives it a name and presses Send Copy. Anyone else in the studio can open NetCopy in the same application, find it in a searchable list of recent copies, and paste it straight into their own scene.

**Impact:** Sharing part of a scene with someone at another desk can now be done near instantaneously all without leaving their scene.

<p align="center">
  <img src="../docs/assets/media/netcopy1.png" width="60%" alt="NetCopy">
</p>

---

## Karmaboy

**Built with:** Houdini, USD

Every modelling, layout or animation publish is rendered in Karma and sent for review automatically. Models go through a QC template with wireframe, grey, ambient occlusion and UV passes, while layout and animation publishes get a full Karma render of the shot.

**Impact:** Every publish is rendered the same way, under the same lighting, so problems with geometry, UVs or animation show up in dailies before the work moves downstream. Supervisors can easily compare these automated renders within ShotGrid.

<p align="center">
  <img src="../docs/assets/media/karmaboy_render.gif" width="100%" alt="Karmaboy - Render">
  <br>
  <img src="../docs/assets/media/karmaboy_anim_layout.png" width="45%" alt="Karmaboy - Animation / Layout Template">
  <img src="../docs/assets/media/modelling_template_for_qc1.png" width="45%" alt="Karmaboy - Modelling QC Template">
</p>

---

## Comp Jumper

**Built with:** Nuke, ShotGrid

Compositors pick another shot in a Nuke panel and their current comp moves onto it. It's saved as that shot's next WIP version, with every Read node repointed to its latest lighting passes and plates, cameras swapped for its latest camera, and the frame range set from ShotGrid. It finishes with a summary of anything it couldn't repoint.

**Impact:** Shots in a sequence can often share most of their comp so instead of rebuilding a script or repointing dozens of Read nodes by hand, compositors carry a finished look across the sequence in one step. Comps stay consistent from shot to shot, and the summary means nothing quietly renders with another shot's passes.

<p align="center">
  <img src="../docs/assets/media/comp_jumper.gif" width="60%" alt="Comp Jumper">
</p>

---

## RV Shot/Sequence Importer

**Built with:** RV, ShotGrid

Inside RV, reviewers choose a department step and task, then either a whole sequence or a hand-picked set of shots, and the latest review renders for all of them load at once.

**Impact:** Setting up a review session no longer means finding each shot's latest render and loading it one at a time. A whole sequence is ready to play in a few clicks, always on the latest versions, which keeps dailies moving.

<p align="center">
  <img src="../docs/assets/media/rv_shot_importer.gif" width="60%" alt="RV Shot/Sequence Importer">
</p>

---

## RV Update to Latest Version

**Built with:** RV

From RV's ALA Tools menu, reviewers bring the current source, or every loaded source, up to its latest version on disk. It works for both movies and image sequences, such as `shot.v003.mov` or `shot_v003.####.exr`.

**Impact:** When new renders land during a review, the session is brought up to date in one click instead of being rebuilt. It never points a source at a version with no files on disk, so the session doesn't break on renders that haven't arrived.

<p align="center">
  <img src="../docs/assets/media/rv_update_shot.gif" width="60%" alt="RV Update to Latest Version">
</p>

---

## RV Increment Version

**Built with:** RV

Reviewers step the current source, or all sources, up or down one version to compare iterations of a shot in place.

**Impact:** Comparing a shot with its earlier versions no longer means loading each one as a separate source. Artists and supervisors flick between iterations to see exactly what changed, and missing versions are skipped automatically.

<p align="center">
  <img src="../docs/assets/media/rv_increment_version_up.gif" width="60%" alt="RV Increment Version">
</p>

---

## Focal Point Tracking

**Built with:** Maya

Artists select a camera with depth of field turned on and run the tool. It creates a focus point locator, and the distance from the camera to that locator drives the camera's focus distance, shown in the viewport with a distance measure. Moving the locator onto the subject sets the focus.

**Impact:** Focus is set by placing a locator in the scene rather than measuring and typing in distances, which makes depth of field and rack focuses much quicker to block out and adjust.

<p align="center">
  <img src="../docs/assets/media/focal_point_tracker1.png" width="60%" alt="Focal Point Tracking">
</p>

---

## Comp Builder: Light Groups

**Built with:** Nuke

The studio's comp template now lays out every light group of each character, such as rim, fill and bounce, as its own adjustable branch, so compositors can balance individual lights directly in Nuke.

**Impact:** Small lighting changes can be made in comp instead of going back to lighting for a re-render. Compositors make those adjustments themselves in minutes, and lighters get fewer small re-render requests.

<p align="center">
  <img src="../docs/assets/media/comp_builder_lpe.png" width="80%" alt="Comp Builder - Light Groups">
</p>

---

## Animation USD Rollout

**Built with:** Maya, ShotGrid, USD

When a rig is republished as USD, the lead chooses a selection of shots and the rig changes are rolled into those shots' USD animation.

**Impact:** Rig fixes reach every affected shot without each animator updating and republishing their animation by hand, so shots stay in sync with the latest rig.

<p align="center">
  <img src="../docs/assets/media/anim_usd_rollout1.png" width="35%" alt="Animation USD Rollout">
</p>

---

## External Node Validation

**Built with:** Maya, ShotGrid

A check in the ShotGrid publisher that looks for nodes outside an asset's group that still affect it. If any are found, the publish fails.

**Impact:** Nodes outside an asset change how it looks in the artist's scene but aren't included when it's exported, so the asset would arrive differently downstream. Catching this at publish time stops broken assets reaching other departments and saves the time spent tracking the problem down later.

<p align="center">
  <img src="../docs/assets/media/external_node_validation1.png" width="40%" alt="External Node Validation - Preview 1">
  <img src="../docs/assets/media/external_node_validation2.png" width="40%" alt="External Node Validation - Preview 2">
</p>

---

## Geometry Sequence Clips

**Built with:** Houdini, USD

Introduced an optional way to cache animated geometry to USD as value clips rather than one large USD file.

**Impact:** Data that doesn't change between frames is no longer written again on every frame, which saves disk space on large caches, and clips can be reused instead of being cached again.

<p align="center">
  <img src="../docs/assets/media/geo_clip_sequence1.png" width="25%" alt="Geometry Sequence Clips - Preview 1">
  <img src="../docs/assets/media/geo_clip_sequence2.png" width="40%" alt="Geometry Sequence Clips - Preview 2">
  <br>
  <img src="../docs/assets/media/geo_clip_sequence3.png" width="70%" alt="Geometry Sequence Clips - Preview 3">
</p>
