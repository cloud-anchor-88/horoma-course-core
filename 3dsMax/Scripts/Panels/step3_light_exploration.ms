-- Step 3 - Light Exploration
-- Updated panel for From The Ground Up / Horoma Studio
-- Uses portable relative paths for tools and assets.
-- Uses post-render globals with the Render Setup dialog closed while editing.

global Horoma_LightExploration_Suns = #()
global Horoma_LightExploration_Rollout
global Horoma_LightExploration_DialogPos = [600,100]

global Horoma_LightExploration_DestroyRollout
global Horoma_LightExploration_IsValidSunNode
global Horoma_LightExploration_ResolveSunNode
global Horoma_LightExploration_CleanupSuns
global Horoma_LightExploration_FetchSelectedSuns
global Horoma_LightExploration_RemoveSunByIndex
global Horoma_LightExploration_SetSunValue
global Horoma_LightExploration_GetSunValue
global Horoma_LightExploration_RebuildRollout
global Horoma_LightExploration_RunTool
global Horoma_LightExploration_MergeAsset
global Horoma_LightExploration_GetToolPath
global Horoma_LightExploration_GetAssetPath
global Horoma_LightExploration_GetPostRenderScriptPath
global Horoma_LightExploration_GetCurrentPostRenderPath
global Horoma_LightExploration_IsCurrentPostRenderEnabled
global Horoma_LightExploration_CloseRenderSetupIfOpen
global Horoma_LightExploration_OpenRenderSetup
global Horoma_LightExploration_IsPostRenderLoaded
global Horoma_LightExploration_TogglePostRenderScript
global Horoma_LightExploration_PanelsRoot = ""
global Horoma_LightExploration_ToolsRoot = ""
global Horoma_LightExploration_AssetsRoot = ""

global Horoma_LightExploration_Tool_AccentLight = "accent_light.ms"
global Horoma_LightExploration_Asset_SunBlockerPlane = "sun_blocker_plane.max"
global Horoma_LightExploration_Asset_SunBlockerSphere = "sun_blocker_sphere.max"
global Horoma_LightExploration_Asset_FakeAtmosphericsSimplePlane = "fake_atmospherics_simple_plane.max"
global Horoma_LightExploration_Asset_FakeAtmosphericsComplexPlanes = "fake_atmospherics_complex_planes.max"
global Horoma_LightExploration_Tool_DomeLights = "multilight_domelights_setup.ms"
global Horoma_LightExploration_Asset_LightAnalysis = "light_analysis.max"
global Horoma_LightExploration_Tool_MultiLightPostRender = "horoma_multilight_postrender.ms"

fn Horoma_LightExploration_DestroyRollout =
(
    try
    (
        if Horoma_LightExploration_Rollout != undefined and Horoma_LightExploration_Rollout.open do
            Horoma_LightExploration_DialogPos = getDialogPos Horoma_LightExploration_Rollout
    )
    catch()

    try (destroyDialog Horoma_LightExploration_Rollout) catch()
)

fn Horoma_LightExploration_IsValidSunNode node =
(
    if node == undefined then return false
    if not isValidNode node then return false

    local cls = classOf node.baseObject as string
    local nm = node.name as string

    if (matchPattern cls pattern:"*Sun*") then return true
    if (matchPattern nm pattern:"*Sun*") then return true

    false
)

fn Horoma_LightExploration_ResolveSunNode node =
(
    if node == undefined then return undefined
    if not isValidNode node then return undefined

    if Horoma_LightExploration_IsValidSunNode node then
    (
        if isProperty node #target and node.target != undefined then return node
    )

    for obj in lights do
    (
        if Horoma_LightExploration_IsValidSunNode obj then
        (
            if isProperty obj #target and obj.target == node then return obj
        )
    )

    undefined
)

fn Horoma_LightExploration_CleanupSuns =
(
    local cleanArray = #()
    for s in Horoma_LightExploration_Suns do
    (
        local resolved = Horoma_LightExploration_ResolveSunNode s
        if resolved != undefined do
        (
            if (findItem cleanArray resolved) == 0 do append cleanArray resolved
        )
    )
    Horoma_LightExploration_Suns = cleanArray
)

fn Horoma_LightExploration_FetchSelectedSuns =
(
    Horoma_LightExploration_CleanupSuns()

    for obj in selection do
    (
        local resolved = Horoma_LightExploration_ResolveSunNode obj
        if resolved != undefined then
        (
            if (findItem Horoma_LightExploration_Suns resolved) == 0 do append Horoma_LightExploration_Suns resolved
        )
    )

    Horoma_LightExploration_RebuildRollout()
)

fn Horoma_LightExploration_RemoveSunByIndex idx =
(
    if idx >= 1 and idx <= Horoma_LightExploration_Suns.count do
    (
        deleteItem Horoma_LightExploration_Suns idx
        Horoma_LightExploration_RebuildRollout()
    )
)

fn Horoma_LightExploration_GetSunValue sunNode propNames defaultValue =
(
    local resolved = Horoma_LightExploration_ResolveSunNode sunNode
    if resolved == undefined then return defaultValue

    for p in propNames do
    (
        if isProperty resolved p then return (getProperty resolved p)
        if isProperty resolved.baseObject p then return (getProperty resolved.baseObject p)
    )

    defaultValue
)

fn Horoma_LightExploration_SetSunValue sunNode propNames newValue =
(
    local resolved = Horoma_LightExploration_ResolveSunNode sunNode
    if resolved == undefined then return false

    for p in propNames do
    (
        if isProperty resolved p then
        (
            setProperty resolved p newValue
            return true
        )

        if isProperty resolved.baseObject p then
        (
            setProperty resolved.baseObject p newValue
            return true
        )
    )

    false
)

fn Horoma_LightExploration_GetToolPath scriptName =
(
    local candidatePaths = #()

    if Horoma_LightExploration_ToolsRoot != "" then append candidatePaths (Horoma_LightExploration_ToolsRoot + "\\" + scriptName)
    if Horoma_LightExploration_PanelsRoot != "" then append candidatePaths (Horoma_LightExploration_PanelsRoot + "\\..\\Tools\\" + scriptName)

    append candidatePaths ((getDir #userScripts) + "\\Tools\\" + scriptName)
    append candidatePaths ((getDir #scripts) + "\\Tools\\" + scriptName)

    for pth in candidatePaths do
    (
        local resolvedPath = pathConfig.normalizePath pth
        if doesFileExist resolvedPath then return resolvedPath
    )

    undefined
)

fn Horoma_LightExploration_GetAssetPath fileName =
(
    if Horoma_LightExploration_AssetsRoot == "" then undefined
    else pathConfig.normalizePath (Horoma_LightExploration_AssetsRoot + "\\" + fileName)
)

fn Horoma_LightExploration_GetPostRenderScriptPath =
(
    Horoma_LightExploration_GetToolPath Horoma_LightExploration_Tool_MultiLightPostRender
)

fn Horoma_LightExploration_GetCurrentPostRenderPath =
(
    local p = ""
    try (p = postRendScript) catch (p = "")
    p
)

fn Horoma_LightExploration_IsCurrentPostRenderEnabled =
(
    local state = false
    try (state = usePostRendScript) catch (state = false)
    state
)

fn Horoma_LightExploration_CloseRenderSetupIfOpen =
(
    try (if renderSceneDialog.isOpen() do renderSceneDialog.close()) catch()
)

fn Horoma_LightExploration_OpenRenderSetup =
(
)

fn Horoma_LightExploration_IsPostRenderLoaded =
(
    local desiredPath = Horoma_LightExploration_GetPostRenderScriptPath()
    local currentPath = Horoma_LightExploration_GetCurrentPostRenderPath()
    if desiredPath == undefined then return false
    if currentPath == undefined or currentPath == "" then return false
    (pathConfig.normalizePath desiredPath) == (pathConfig.normalizePath currentPath)
)

fn Horoma_LightExploration_TogglePostRenderScript =
(
    local desiredPath = Horoma_LightExploration_GetPostRenderScriptPath()
    if desiredPath == undefined then
    (
        messageBox ("Tool script not found in the Tools folder:\n\n" + Horoma_LightExploration_Tool_MultiLightPostRender) title:"Light Exploration"
        return false
    )

    Horoma_LightExploration_CloseRenderSetupIfOpen()

    if Horoma_LightExploration_IsPostRenderLoaded() and Horoma_LightExploration_IsCurrentPostRenderEnabled() then
    (
        try (usePostRendScript = false) catch()
    )
    else
    (
        try (postRendScript = desiredPath) catch()
        try (usePostRendScript = true) catch()
    )

    Horoma_LightExploration_RebuildRollout()
    true
)

fn Horoma_LightExploration_RunTool scriptName =
(
    local toolPath = Horoma_LightExploration_GetToolPath scriptName

    if toolPath != undefined then
    (
        fileIn toolPath
        true
    )
    else
    (
        messageBox ("Tool script not found:\n\n" + scriptName) title:"Light Exploration"
        false
    )
)

fn Horoma_LightExploration_MergeAsset fileName niceName =
(
    local assetPath = Horoma_LightExploration_GetAssetPath fileName

    if assetPath == undefined then
    (
        messageBox "Assets root could not be resolved." title:"Light Exploration"
        return false
    )

    if doesFileExist assetPath then
    (
        mergeMAXFile assetPath redrawViews:false prompt:false
        true
    )
    else
    (
        messageBox (niceName + " asset not found:\n\n" + assetPath) title:"Light Exploration"
        false
    )
)

fn Horoma_LightExploration_RebuildRollout =
(
    Horoma_LightExploration_DestroyRollout()
    Horoma_LightExploration_CleanupSuns()

    local sunCount = Horoma_LightExploration_Suns.count
    local sunBlockHeight = if sunCount > 0 then (sunCount * 96 + 24) else 82

    local quickTop = 78
    local quickHeight = 194
    local sunTop = quickTop + quickHeight + 14
    local analysisTop = sunTop + sunBlockHeight + 14
    local analysisHeight = 140
    local rolloutHeight = analysisTop + analysisHeight + 18

    local rolloutDef = "rollout Horoma_LightExploration_Rollout \"Step 3 - Light Exploration\" width:460 height:" + rolloutHeight as string + "\n"
    rolloutDef += "(\n"
    rolloutDef += " on Horoma_LightExploration_Rollout moved pos do ::Horoma_LightExploration_DialogPos = pos\n"
    rolloutDef += " label lblTitle \"Step 3 - Light Exploration\" pos:[10,10] width:430 height:22\n"
    rolloutDef += " label lblDesc1 \"Create test lights, compare sun setups, and prepare the scene\" pos:[10,32] width:430 height:16\n"
    rolloutDef += " label lblDesc2 \"for light analysis.\" pos:[10,48] width:430 height:16\n"

    rolloutDef += " groupBox grpQuickLighting \"Quick Lighting\" pos:[10," + quickTop as string + "] width:440 height:" + quickHeight as string + "\n"
    rolloutDef += " button btnAccentLight \"Create Accent Light\" pos:[20," + (quickTop + 24) as string + "] width:420 height:24 toolTip:\"Create a focused accent light above the selected object.\"\n"
    rolloutDef += " button btnSunBlockerPlane \"Create Sun Blocker (Plane)\" pos:[20," + (quickTop + 52) as string + "] width:420 height:24 toolTip:\"Add a plane-based sun blocker setup to quickly shape or soften direct sunlight.\"\n"
    rolloutDef += " button btnSunBlockerSphere \"Create Sun Blocker (Sphere)\" pos:[20," + (quickTop + 80) as string + "] width:420 height:24 toolTip:\"Add a sphere-based sun blocker setup to quickly shape or soften direct sunlight.\"\n"
    rolloutDef += " button btnFakeAtmosSimple \"Add Fake Atmospherics (Simple Plane)\" pos:[20," + (quickTop + 108) as string + "] width:420 height:24 toolTip:\"Add a simple fake atmospherics setup for quick depth and light separation (fog, local fog, rain, mist, dust).\"\n"
    rolloutDef += " button btnFakeAtmosComplex \"Add Fake Atmospherics (Complex Planes)\" pos:[20," + (quickTop + 136) as string + "] width:420 height:24 toolTip:\"Add a more advanced fake atmospherics setup with multiple planes for richer depth (fog, local fog, rain, mist, dust).\"\n"

    rolloutDef += " groupBox grpSunComparison \"Sun Comparison\" pos:[10," + sunTop as string + "] width:440 height:" + sunBlockHeight as string + "\n"
    rolloutDef += " button btnFetchSuns \"Fetch Selected Suns\" pos:[20," + (sunTop + 24) as string + "] width:420 height:24 toolTip:\"Add the selected V-Ray suns, or their targets, to this panel so you can compare and adjust them.\"\n"

    if sunCount == 0 then
    (
        rolloutDef += " label lblNoSuns1 \"No suns fetched yet. Select one or more VRaySun objects,\" pos:[20," + (sunTop + 58) as string + "] width:420 height:16\n"
        rolloutDef += " label lblNoSuns2 \"or their targets, then click 'Fetch Selected Suns'.\" pos:[20," + (sunTop + 74) as string + "] width:420 height:16\n"
    )
    else
    (
        local y = sunTop + 56
        for i = 1 to sunCount do
        (
            local sunNode = Horoma_LightExploration_Suns[i]
            local safeName = substituteString sunNode.name "\"" "'"
            local sizeValue = Horoma_LightExploration_GetSunValue sunNode #(#size_multiplier, #sizeMultiplier, #size_mult, #size) 1.0
            local intensityValue = Horoma_LightExploration_GetSunValue sunNode #(#intensity_multiplier, #intensityMultiplier, #multiplier, #intensity_mult) 1.0

            rolloutDef += " label lblSun" + i as string + " \"Sun " + i as string + ": " + safeName + "\" pos:[20," + y as string + "] width:386 height:16\n"
            rolloutDef += " button btnRemoveSun" + i as string + " \"X\" pos:[410," + (y - 2) as string + "] width:30 height:18 toolTip:\"Remove this sun from the comparison list.\"\n"
            rolloutDef += " spinner spnIntensity" + i as string + " \"Intensity\" pos:[20," + (y + 22) as string + "] width:200 height:16 range:[0,100000," + intensityValue as string + "] type:#float scale:0.1 toolTip:\"Adjust the intensity of this sun.\"\n"
            rolloutDef += " spinner spnSize" + i as string + " \"Size\" pos:[240," + (y + 22) as string + "] width:200 height:16 range:[0,1000," + sizeValue as string + "] type:#float scale:0.1 toolTip:\"Adjust the size of this sun to change the softness of shadows.\"\n"
            rolloutDef += " button btnSelectSun" + i as string + " \"Select Sun\" pos:[20," + (y + 50) as string + "] width:420 height:20 toolTip:\"Select this sun in the scene.\"\n"
            y += 96
        )
    )

    rolloutDef += " groupBox grpLightAnalysis \"Light Analysis\" pos:[10," + analysisTop as string + "] width:440 height:" + analysisHeight as string + "\n"
    rolloutDef += " button btnImportLightAnalysis \"Import Light Analysis\" pos:[20," + (analysisTop + 24) as string + "] width:420 height:24 toolTip:\"Import the light analysis helper setup into the current scene.\"\n"
    rolloutDef += " button btnCreateDomeLights \"Create Dome Lights for MultiLight\" pos:[20," + (analysisTop + 52) as string + "] width:420 height:24 toolTip:\"Create the dome lights needed for a MultiLight lighting analysis workflow.\"\n"
    rolloutDef += " button btnTogglePostRender \"Toggle MultiLight Post-Render\" pos:[20," + (analysisTop + 80) as string + "] width:280 height:24 toolTip:\"Enable or disable the MultiLight post-render script for this scene.\"\n"
    rolloutDef += " label lblPostRenderStatus \"Status: " + (if (Horoma_LightExploration_IsPostRenderLoaded() and Horoma_LightExploration_IsCurrentPostRenderEnabled()) then "ON" else "OFF") + "\" pos:[310," + (analysisTop + 84) as string + "] width:130 height:16\n"
    rolloutDef += " label lblNote1 \"Remember to enable the LightMix render element for this to work.\" pos:[20," + (analysisTop + 112) as string + "] width:420 height:16\n"

    rolloutDef += "\n"
    rolloutDef += " on btnAccentLight pressed do ::Horoma_LightExploration_RunTool ::Horoma_LightExploration_Tool_AccentLight\n"
    rolloutDef += " on btnSunBlockerPlane pressed do ::Horoma_LightExploration_MergeAsset ::Horoma_LightExploration_Asset_SunBlockerPlane \"Sun Blocker (Plane)\"\n"
    rolloutDef += " on btnSunBlockerSphere pressed do ::Horoma_LightExploration_MergeAsset ::Horoma_LightExploration_Asset_SunBlockerSphere \"Sun Blocker (Sphere)\"\n"
    rolloutDef += " on btnFakeAtmosSimple pressed do ::Horoma_LightExploration_MergeAsset ::Horoma_LightExploration_Asset_FakeAtmosphericsSimplePlane \"Fake Atmospherics (Simple Plane)\"\n"
    rolloutDef += " on btnFakeAtmosComplex pressed do ::Horoma_LightExploration_MergeAsset ::Horoma_LightExploration_Asset_FakeAtmosphericsComplexPlanes \"Fake Atmospherics (Complex Planes)\"\n"
    rolloutDef += " on btnFetchSuns pressed do ::Horoma_LightExploration_FetchSelectedSuns()\n"

    if sunCount > 0 then
    (
        for i = 1 to sunCount do
        (
            rolloutDef += " on btnRemoveSun" + i as string + " pressed do ::Horoma_LightExploration_RemoveSunByIndex " + i as string + "\n"
            rolloutDef += " on spnIntensity" + i as string + " changed val do ::Horoma_LightExploration_SetSunValue ::Horoma_LightExploration_Suns[" + i as string + "] #(#intensity_multiplier, #intensityMultiplier, #multiplier, #intensity_mult) val\n"
            rolloutDef += " on spnSize" + i as string + " changed val do ::Horoma_LightExploration_SetSunValue ::Horoma_LightExploration_Suns[" + i as string + "] #(#size_multiplier, #sizeMultiplier, #size_mult, #size) val\n"
            rolloutDef += " on btnSelectSun" + i as string + " pressed do select ::Horoma_LightExploration_Suns[" + i as string + "]\n"
        )
    )

    rolloutDef += " on btnImportLightAnalysis pressed do ::Horoma_LightExploration_MergeAsset ::Horoma_LightExploration_Asset_LightAnalysis \"Light Analysis\"\n"
    rolloutDef += " on btnCreateDomeLights pressed do ::Horoma_LightExploration_RunTool ::Horoma_LightExploration_Tool_DomeLights\n"
    rolloutDef += " on btnTogglePostRender pressed do ::Horoma_LightExploration_TogglePostRenderScript()\n"
    rolloutDef += ")\n"

    execute rolloutDef
    createDialog Horoma_LightExploration_Rollout pos:Horoma_LightExploration_DialogPos style:#(#style_titlebar, #style_sysmenu, #style_toolwindow)
)

try
(
    local thisScript = getSourceFileName()
    if thisScript != undefined and thisScript != "" then
    (
        Horoma_LightExploration_PanelsRoot = pathConfig.normalizePath (getFilenamePath thisScript)
        Horoma_LightExploration_ToolsRoot = pathConfig.normalizePath (Horoma_LightExploration_PanelsRoot + "\\..\\Tools")
        Horoma_LightExploration_AssetsRoot = pathConfig.normalizePath (Horoma_LightExploration_PanelsRoot + "\\..\\..\\Assets\\Step3")
    )
)
catch()

Horoma_LightExploration_RebuildRollout()