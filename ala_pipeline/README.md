# ALA Pipeline

## Table of Contents
- [Karma Lighting Submission](#karma-lighting-submission)
- [Mari to Houdini Pipeline](#mari-to-houdini-pipeline)
- [NetCopy](#netcopy)
- [Karmaboy](#karmaboy)
- [Focal Point Tracking](#focal-point-tracking)
- [Comp Builder - Light Groups Extension](#comp-builder---light-groups-extension)
- [RV Shot Updater](#rv-shot-updater)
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

<!-- Images -->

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

<!-- Images -->

---

## RV Shot Updater

**Built with:** RV

Developed a tool that allows artists to immediately update any shots they have to the latest version in RV.

Planned features include quick versioning up and down and quick import of sequences and shots.

<!-- Images -->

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
