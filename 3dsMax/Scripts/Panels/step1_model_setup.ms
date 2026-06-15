-- Step 1 - Model Setup
-- Updated panel for From The Ground Up / Horoma Studio
-- Resolves tools from the installed package structure:
-- Root\Scripts\Panels\step1_model_setup.ms
-- Root\Scripts\Tools\*.ms

global Horoma_ModelSetup_MaterialLibrary
global Horoma_ModelSetup_Rollout
global Horoma_ModelSetup_LoadedLibraryPath = ""
global Horoma_ModelSetup_HideAfterApply = false
global Horoma_ModelSetup_HiddenObjects = #()
global Horoma_ModelSetup_DialogPos = [100,100]

global Horoma_ModelSetup_DestroyRollout
global Horoma_ModelSetup_CloseLibrary
global Horoma_ModelSetup_ApplyMaterial
global Horoma_ModelSetup_RestoreHiddenObjects
global Horoma_ModelSetup_RebuildRollout
global Horoma_ModelSetup_RunTool
global Horoma_ModelSetup_UpdateOverrideStatus
global Horoma_ModelSetup_GetOverrideStatusText
global Horoma_ModelSetup_SortMatEntriesByName
global Horoma_ModelSetup_PanelsRoot = ""
global Horoma_ModelSetup_ToolsRoot = ""

global Horoma_ModelSetup_Tool_AutoMerge = "auto_merge.ms"
global Horoma_ModelSetup_Tool_SetupOverride = "setup_override.ms"
global Horoma_ModelSetup_Tool_ToggleOverride = "toggle_override.ms"
global Horoma_ModelSetup_Tool_AddExclude = "add_selection_to_override_exclude.ms"
global Horoma_ModelSetup_Tool_PurgeOverride = "purge_override.ms"

fn Horoma_ModelSetup_DestroyRollout =
(
    try
    (
        if Horoma_ModelSetup_Rollout != undefined and Horoma_ModelSetup_Rollout.open do
            Horoma_ModelSetup_DialogPos = getDialogPos Horoma_ModelSetup_Rollout
    )
    catch()

    try (destroyDialog Horoma_ModelSetup_Rollout) catch()
)

fn Horoma_ModelSetup_CloseLibrary =
(
    Horoma_ModelSetup_MaterialLibrary = undefined
)

fn Horoma_ModelSetup_RestoreHiddenObjects =
(
    if Horoma_ModelSetup_HiddenObjects.count > 0 then
    (
        for obj in Horoma_ModelSetup_HiddenObjects where isValidNode obj do obj.isHidden = false
        Horoma_ModelSetup_HiddenObjects = #()
        true
    )
    else
    (
        false
    )
)

fn Horoma_ModelSetup_ApplyMaterial matIndex hideAfterApply =
(
    if Horoma_ModelSetup_MaterialLibrary == undefined then
    (
        messageBox "Please load a material library first." title:"Model Setup"
        return false
    )

    if selection.count == 0 then
    (
        messageBox "Please select one or more objects first." title:"Model Setup"
        return false
    )

    local theMat = Horoma_ModelSetup_MaterialLibrary[matIndex]
    if theMat == undefined then return false

    for obj in selection do
    (
        obj.name = theMat.name
        obj.material = theMat

        if hideAfterApply do
        (
            if (findItem Horoma_ModelSetup_HiddenObjects obj) == 0 do append Horoma_ModelSetup_HiddenObjects obj
            obj.isHidden = true
        )
    )

    true
)

fn Horoma_ModelSetup_GetOverrideStatusText =
(
    if (classOf renderers.current != VRay) then
    (
        "Override Status: V-Ray not active"
    )
    else
    (
        local vr = renderers.current
        local stateText = if vr.options_overrideMtl_on then "ON" else "OFF"
        local exclCount = 0
        try (exclCount = vr.excludeListOverrideMtl.count) catch (exclCount = 0)
        ("Override Status: " + stateText + " | Excluded: " + exclCount as string)
    )
)

fn Horoma_ModelSetup_UpdateOverrideStatus =
(
    try
    (
        if Horoma_ModelSetup_Rollout != undefined and Horoma_ModelSetup_Rollout.open do
            Horoma_ModelSetup_Rollout.lblOverrideStatus.text = Horoma_ModelSetup_GetOverrideStatusText()
    )
    catch()
)

fn Horoma_ModelSetup_RunTool scriptName =
(
    local candidatePaths = #()

    if Horoma_ModelSetup_ToolsRoot != "" then
        append candidatePaths (Horoma_ModelSetup_ToolsRoot + "\\" + scriptName)

    if Horoma_ModelSetup_PanelsRoot != "" then
        append candidatePaths (Horoma_ModelSetup_PanelsRoot + "\\..\\Tools\\" + scriptName)

    append candidatePaths ((getDir #userScripts) + "\\Tools\\" + scriptName)
    append candidatePaths ((getDir #scripts) + "\\Tools\\" + scriptName)

    for pth in candidatePaths do
    (
        local resolvedPath = pathConfig.normalizePath pth
        if doesFileExist resolvedPath then
        (
            fileIn resolvedPath
            Horoma_ModelSetup_UpdateOverrideStatus()
            return true
        )
    )

    local msg = "Missing script:\n\n" + scriptName + "\n\nLooked in:\n"
    for pth in candidatePaths do msg += (pathConfig.normalizePath pth + "\n")
    messageBox msg title:"Model Setup"
    false
)

fn Horoma_ModelSetup_SortMatEntriesByName a b =
(
    local nameA = toLower a[2]
    local nameB = toLower b[2]

    case of
    (
        (nameA < nameB): -1
        (nameA > nameB): 1
        default: 0
    )
)

fn Horoma_ModelSetup_RebuildRollout =
(
    Horoma_ModelSetup_DestroyRollout()

    local hasLibrary = (isKindOf Horoma_ModelSetup_MaterialLibrary MaterialLibrary)
    local materialCount = if hasLibrary then Horoma_ModelSetup_MaterialLibrary.count else 0
    local visibleMaterialCount = 0
    local sortedMatEntries = #()

    if hasLibrary do
    (
        for i = 1 to materialCount do
        (
            local mat = Horoma_ModelSetup_MaterialLibrary[i]
            if mat != undefined do
            (
                visibleMaterialCount += 1
                append sortedMatEntries #(i, mat.name)
            )
        )

        if sortedMatEntries.count > 1 do qsort sortedMatEntries Horoma_ModelSetup_SortMatEntriesByName
    )

    local numRows = if visibleMaterialCount > 0 then (ceil (visibleMaterialCount / 2.0)) else 0
    local libraryHeight = if hasLibrary then (88 + numRows * 30) else 0
    local rolloutHeight = 442 + libraryHeight

    local rolloutDef = "rollout Horoma_ModelSetup_Rollout \"Step 1 - Model Setup\" width:460 height:" + rolloutHeight as string + "\n"
    rolloutDef += "(\n"
    rolloutDef += " on Horoma_ModelSetup_Rollout moved pos do ::Horoma_ModelSetup_DialogPos = pos\n"
    rolloutDef += " on Horoma_ModelSetup_Rollout open do ::Horoma_ModelSetup_UpdateOverrideStatus()\n"
    rolloutDef += " label lblTitle \"Step 1 - Model Setup\" pos:[10,10] width:430 height:22\n"
    rolloutDef += " label lblDesc1 \"Quickly organize the model, assign materials, and prepare surfaces\" pos:[10,32] width:430 height:16\n"
    rolloutDef += " label lblDesc2 \"for texture refinement and override work.\" pos:[10,48] width:430 height:16\n"

    rolloutDef += " groupBox grpOrganization \"Organization\" pos:[10,78] width:440 height:62\n"
    rolloutDef += " button btnAutoMerge \"Auto Merge\" pos:[20,102] width:420 height:26 toolTip:\"Automatically organize and consolidate the selected model elements.\"\n"

    rolloutDef += " groupBox grpMaterials \"Material Assignment\" pos:[10,148] width:440 height:122\n"
    rolloutDef += " button btnLoadLibrary \"Load Library\" pos:[20,172] width:420 height:26 toolTip:\"Load a material library so you can assign placeholder materials to the selected geometry.\"\n"

    if hasLibrary then
    (
        local shortName = getFilenameFile Horoma_ModelSetup_LoadedLibraryPath
        local safeName = substituteString shortName "\"" "'"
        rolloutDef += " label lblLibraryLoaded \"Loaded library: " + safeName + "\" pos:[20,204] width:420 height:16\n"
        rolloutDef += " checkbox chkHideAfterApply \"Hide mesh after apply\" pos:[20,222] width:200 height:16 checked:" + (Horoma_ModelSetup_HideAfterApply as string) + " toolTip:\"Hide objects after assigning a material so you can work through the model piece by piece.\"\n"
        rolloutDef += " button btnRestoreHidden \"Restore Hidden Meshes\" pos:[20,242] width:420 height:20 toolTip:\"Unhide all meshes that were hidden after material assignment in this session.\"\n"
    )
    else
    (
        rolloutDef += " label lblLibraryLoaded \"No library loaded.\" pos:[20,204] width:420 height:16\n"
        rolloutDef += " button btnRestoreHidden \"Restore Hidden Meshes\" pos:[20,234] width:420 height:20 toolTip:\"Unhide all meshes that were hidden after material assignment in this session.\"\n"
    )

    rolloutDef += " groupBox grpRefining \"Texture Refining\" pos:[10,278] width:440 height:152\n"
    rolloutDef += " label lblOverrideStatus \"Override Status: --\" pos:[20,300] width:420 height:16\n"
    rolloutDef += " button btnSetupOverride \"Setup Override\" pos:[20,320] width:420 height:24 toolTip:\"Create and configure the V-Ray material override setup used for texture refinement.\"\n"
    rolloutDef += " button btnToggleOverride \"Toggle Override\" pos:[20,348] width:420 height:24 toolTip:\"Turn the V-Ray material override on or off without rebuilding it.\"\n"
    rolloutDef += " button btnAddExclude \"Add Selection To Override Exclude\" pos:[20,376] width:420 height:24 toolTip:\"Exclude the selected objects from the material override so their original materials remain visible.\"\n"
    rolloutDef += " button btnPurgeOverride \"Purge Override\" pos:[20,404] width:420 height:24 toolTip:\"Remove the current override setup and clear its exclusion list.\"\n"

    if hasLibrary then
    (
        local libraryTop = 442
        local libraryGroupHeight = 60 + numRows * 30
        rolloutDef += " groupBox grpLibrary \"Loaded Materials\" pos:[10," + libraryTop as string + "] width:440 height:" + libraryGroupHeight as string + "\n"

        local leftPosX = 20
        local rightPosX = 235
        local btnPosY = libraryTop + 24
        local columnSwitch = true

        for entry in sortedMatEntries do
        (
            local originalIndex = entry[1]
            local mat = Horoma_ModelSetup_MaterialLibrary[originalIndex]

            if mat != undefined then
            (
                local btnName = "btnMat" + originalIndex as string
                local btnPosX = if columnSwitch then leftPosX else rightPosX
                local safeMatName = substituteString mat.name "\"" "'"
                local safeTipName = substituteString safeMatName "\"" "'"
                rolloutDef += " button " + btnName + " \"" + safeMatName + "\" pos:[" + btnPosX as string + "," + btnPosY as string + "] width:205 height:24 toolTip:\"Assign material '" + safeTipName + "' to the current selection.\"\n"

                if not columnSwitch do btnPosY += 30
                columnSwitch = not columnSwitch
            )
        )
    )

    rolloutDef += "\n"
    rolloutDef += " on btnAutoMerge pressed do ( ::Horoma_ModelSetup_RunTool ::Horoma_ModelSetup_Tool_AutoMerge )\n"

    rolloutDef += " on btnLoadLibrary pressed do (\n"
    rolloutDef += " local filename = getOpenFileName caption:\"Select Material Library\" types:\"Material Library (*.mat)|*.mat\" initialDir:\"\"\n"
    rolloutDef += " if filename != undefined then (\n"
    rolloutDef += " ::Horoma_ModelSetup_CloseLibrary()\n"
    rolloutDef += " ::Horoma_ModelSetup_MaterialLibrary = loadTempMaterialLibrary filename\n"
    rolloutDef += " if classOf ::Horoma_ModelSetup_MaterialLibrary == MaterialLibrary then (\n"
    rolloutDef += " ::Horoma_ModelSetup_LoadedLibraryPath = filename\n"
    rolloutDef += " ::Horoma_ModelSetup_RebuildRollout()\n"
    rolloutDef += " ) else (\n"
    rolloutDef += " ::Horoma_ModelSetup_MaterialLibrary = undefined\n"
    rolloutDef += " ::Horoma_ModelSetup_LoadedLibraryPath = \"\"\n"
    rolloutDef += " messageBox \"Failed to load material library. Please ensure you selected a valid .mat file.\" title:\"Model Setup\"\n"
    rolloutDef += " )\n"
    rolloutDef += " )\n"
    rolloutDef += " )\n"

    rolloutDef += " on btnRestoreHidden pressed do (\n"
    rolloutDef += " if ::Horoma_ModelSetup_RestoreHiddenObjects() then (\n"
    rolloutDef += " messageBox \"Previously hidden meshes have been restored.\" title:\"Model Setup\"\n"
    rolloutDef += " ) else (\n"
    rolloutDef += " messageBox \"There are no stored hidden meshes to restore.\" title:\"Model Setup\"\n"
    rolloutDef += " )\n"
    rolloutDef += " )\n"

    if hasLibrary then
        rolloutDef += " on chkHideAfterApply changed state do ::Horoma_ModelSetup_HideAfterApply = state\n"

    rolloutDef += " on btnSetupOverride pressed do ( ::Horoma_ModelSetup_RunTool ::Horoma_ModelSetup_Tool_SetupOverride )\n"
    rolloutDef += " on btnToggleOverride pressed do ( ::Horoma_ModelSetup_RunTool ::Horoma_ModelSetup_Tool_ToggleOverride )\n"
    rolloutDef += " on btnAddExclude pressed do ( ::Horoma_ModelSetup_RunTool ::Horoma_ModelSetup_Tool_AddExclude )\n"
    rolloutDef += " on btnPurgeOverride pressed do ( ::Horoma_ModelSetup_RunTool ::Horoma_ModelSetup_Tool_PurgeOverride )\n"

    if hasLibrary then
    (
        for entry in sortedMatEntries do
        (
            local originalIndex = entry[1]
            local mat = Horoma_ModelSetup_MaterialLibrary[originalIndex]

            if mat != undefined then
            (
                local btnName = "btnMat" + originalIndex as string
                rolloutDef += " on " + btnName + " pressed do ::Horoma_ModelSetup_ApplyMaterial " + originalIndex as string + " ::Horoma_ModelSetup_HideAfterApply\n"
            )
        )
    )

    rolloutDef += ")\n"

    execute rolloutDef
    createDialog Horoma_ModelSetup_Rollout pos:Horoma_ModelSetup_DialogPos style:#(#style_titlebar, #style_sysmenu, #style_toolwindow)
)

try
(
    local thisScript = getSourceFileName()
    if thisScript != undefined and thisScript != "" then
    (
        Horoma_ModelSetup_PanelsRoot = pathConfig.normalizePath (getFilenamePath thisScript)
        Horoma_ModelSetup_ToolsRoot = pathConfig.normalizePath (Horoma_ModelSetup_PanelsRoot + "\\..\\Tools")
    )
)
catch()

Horoma_ModelSetup_CloseLibrary()
Horoma_ModelSetup_RebuildRollout()