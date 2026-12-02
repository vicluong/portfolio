# ALA Pipeline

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
- [Comp Builder - Light Groups Extension](#comp-builder---light-groups-extension)
- [Animation USD Rollout](#animation-usd-rollout)
- [Modelling Template For QC](#modelling-template-for-qc)
- [External Node Validation](#external-node-validation)
- [Geometry Sequence Clips Integration](#geometry-sequence-clips-integration)
- [Draft Deletion](#draft-deletion)


## Karma Lighting Submission

**Built with:** Tractor, Houdini, Nuke

Developed a pipeline between Houdini and Nuke that provides users with various render settings before automatically rendering denoised frames that then connect to Nuke review tools.

<p align="center">
  <img src="../docs/assets/media/karma_lighting_submission.png" width="60%" alt="Karma Lighting Submission">
  <br>
  <img src="../docs/assets/media/direct_submission.gif" width="45%" alt="Karma Lighting Submission - Farm Submitter node">
</p>

---

## Mari to Houdini Pipeline

**Built with:** Mari, Houdini

Developed a pipeline between Mari and Houdini that streamlines the transfer of textures, automating the process of import and material setup while seamlessly integrating with the current ALA pipeline infrastructure.

<p align="center">
  <img src="../docs/assets/media/mari_to_houdini_pipeline_preview1.png" width="60%" alt="Mari to Houdini Pipeline - Preview 1">
  <img src="../docs/assets/media/mari_to_houdini_pipeline_preview2.png" width="30%" alt="Mari to Houdini Pipeline - Preview 2">
</p>

---

## NetCopy

**Built with:** Maya, Houdini  
**Integrated with:** Katana, Nuke

Developed a cross-DCC tool that can quickly transfer assets, animations and nodes to other desktops that share the same disk space.

<p align="center">
  <img src="../docs/assets/media/netcopy1.png" width="60%" alt="NetCopy">
</p>

---

## Karmaboy

**Built with:** Houdini

Developed an automated procedure upon publish of a USD layout / animation that fully renders the scene in Karma.

<p align="center">
  <img src="../docs/assets/media/karmaboy_render.gif" width="100%" alt="Karmaboy - Render">
  <br>
  <img src="../docs/assets/media/karmaboy_anim_layout.png" width="45%" alt="Karmaboy - Animation / Layout Template">
</p>

---

## Comp Jumper

**Built with:** Nuke, ShotGrid

Developed a Nuke panel that lets compositors reuse a finished comp on any other shot. It saves the current script as the target shot's next WIP version, repoints every Read node to that shot's latest lighting passes and plates, swaps USD and Alembic cameras to the target shot's latest camera, and sets the frame range from ShotGrid. It ends with a summary of anything that couldn't be repointed.

<p align="center">
  <img src="../docs/assets/media/comp_jumper.gif" width="60%" alt="Comp Jumper">
</p>

---

## RV Shot/Sequence Importer

**Built with:** RV, ShotGrid

Developed a ShotGrid-connected importer for RV that loads the latest review renders for a whole sequence or a hand-picked set of shots, for a chosen step and task, all at once. It loads only after RV's ShotGrid Toolkit bootstrap has finished, so it always runs against the correct pipeline core.

<p align="center">
  <img src="../docs/assets/media/rv_shot_importer.gif" width="60%" alt="RV Shot/Sequence Importer">
</p>

---

## RV Update to Latest Version

**Built with:** RV

Developed a tool that repoints the current source, or every loaded source, to its latest version on disk. It works with both movies and image sequences (e.g. `shot.v003.mov`, `shot_v003.####.exr`) and only switches once the new version's files actually exist.

<p align="center">
  <img src="../docs/assets/media/rv_update_shot.gif" width="60%" alt="RV Update to Latest Version">
</p>

---

## RV Increment Version

**Built with:** RV

Developed a tool that steps the current source, or all sources, up or down a version (`Ctrl+PgUp` / `Ctrl+PgDown`), skipping versions with missing files, so artists can compare iterations without reloading anything.

<p align="center">
  <img src="../docs/assets/media/rv_increment_version_up.gif" width="60%" alt="RV Increment Version">
</p>

---

## Focal Point Tracking

**Built with:** Maya

Developed a tool that allows for the quick manipulation of the depth of field based on the location of a focal point locator.

<p align="center">
  <img src="../docs/assets/media/focal_point_tracker1.png" width="60%" alt="Focal Point Tracking">
</p>

<!-- GIF -->

---

## Comp Builder - Light Groups Extension

**Built with:** Nuke

Extended the existing comp builder tool to support the manipulation of light groups.

<p align="center">
  <img src="../docs/assets/media/comp_builder_lpe.png" width="80%" alt="Comp Builder - Light Groups Extension">
</p>

---
## Animation USD Rollout

**Built with:** Maya, ShotGrid, USD

Co-developed a tool that allows for any USD rig publishes to propagate their changes to the relevant USD animations.

<p align="center">
  <img src="../docs/assets/media/anim_usd_rollout1.png" width="35%" alt="Animation USD Rollout">
</p>

<!-- Code snippet / Images -->

---

## Modelling Template For QC

**Built with:** Houdini

Co-developed a modelling template for use in Houdini for QC.

<p align="center">
  <img src="../docs/assets/media/modelling_template_for_qc1.png" width="60%" alt="Modelling Template For QC">
</p>

---

## External Node Validation

**Built with:** Maya, ShotGrid

Implemented a validation check that ensures artists don't affect their submissions with external nodes, unless specified otherwise.

<p align="center">
  <img src="../docs/assets/media/external_node_validation1.png" width="40%" alt="External Node Validation - Preview 1">
  <img src="../docs/assets/media/external_node_validation2.png" width="40%" alt="External Node Validation - Preview 2">
</p>

---

## Geometry Sequence Clips Integration

**Built with:** Houdini, USD

Implemented the optional use of geometry sequence clips to save disk space and reuse animation clips.

<p align="center">
  <img src="../docs/assets/media/geo_clip_sequence1.png" width="25%" alt="Geometry Sequence Clips Integration - Preview 1">
  <img src="../docs/assets/media/geo_clip_sequence2.png" width="40%" alt="Geometry Sequence Clips Integration - Preview 2">
  <br>
  <img src="../docs/assets/media/geo_clip_sequence3.png" width="70%" alt="Geometry Sequence Clips Integration - Preview 3">
</p>

---

## Draft Deletion

**Built with:** Houdini, ShotGrid

Implemented the ability to tag renders in ShotGrid and then delete them later on.

<p align="center">
  <img src="../docs/assets/media/draft_deletion.png" width="100%" alt="Draft Deletion">
</p>

<!-- Code snippet / Images -->
