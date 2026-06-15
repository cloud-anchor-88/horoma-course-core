-- Step 2 - Model Detailing
-- Portable panel for importing Step 2 .max assets from:
-- Root\Assets\Step2\
-- and helper scripts from:
-- Root\Scripts\Tools\

global Horoma_Step2_Rollout
global Horoma_Step2_DialogPos = [140,100]
global Horoma_Step2_DestroyRollout
global Horoma_Step2_RebuildRollout
global Horoma_Step2_RunTool
global Horoma_Step2_MergeAsset
global Horoma_Step2_GetAssetPath
global Horoma_Step2_GetToolPath
global Horoma_Step2_PanelsRoot = ""
global Horoma_Step2_ToolsRoot = ""
global Horoma_Step2_AssetsRoot = ""

global Horoma_Step2_Tool_WindowsPrepping = "step2_windows_prepping.ms"

fn Horoma_Step2_DestroyRollout =
(
    try
    (
        if Horoma_Step2_Rollout != undefined and Horoma_Step2_Rollout.open do
            Horoma_Step2_DialogPos = getDialogPos Horoma_Step2_Rollout
    )
    catch()

    try (destroyDialog Horoma_Step2_Rollout) catch()
)

fn Horoma_Step2_GetAssetPath fileName =
(
    if Horoma_Step2_AssetsRoot == "" then
        undefined
    else
        pathConfig.normalizePath (Horoma_Step2_AssetsRoot + "\\" + fileName)
)

fn Horoma_Step2_GetToolPath scriptName =
(
    local candidatePaths = #()

    if Horoma_Step2_ToolsRoot != "" then
        append candidatePaths (Horoma_Step2_ToolsRoot + "\\" + scriptName)

    if Horoma_Step2_PanelsRoot != "" then
        append candidatePaths (Horoma_Step2_PanelsRoot + "\\..\\Tools\\" + scriptName)

    append candidatePaths ((getDir #userScripts) + "\\Tools\\" + scriptName)
    append candidatePaths ((getDir #scripts) + "\\Tools\\" + scriptName)

    for pth in candidatePaths do
    (
        local resolvedPath = pathConfig.normalizePath pth
        if doesFileExist resolvedPath then return resolvedPath
    )

    undefined
)

fn Horoma_Step2_MergeAsset fileName niceName =
(
    local assetPath = Horoma_Step2_GetAssetPath fileName

    if assetPath == undefined then
    (
        messageBox "Assets root could not be resolved." title:"Step 2 - Model Detailing"
        return false
    )

    if doesFileExist assetPath then
    (
        mergeMAXFile assetPath redrawViews:false prompt:false
        true
    )
    else
    (
        messageBox (niceName + " asset not found:\n\n" + assetPath) title:"Step 2 - Model Detailing"
        false
    )
)

fn Horoma_Step2_RunTool scriptName =
(
    local toolPath = Horoma_Step2_GetToolPath scriptName

    if toolPath != undefined then
    (
        fileIn toolPath
        true
    )
    else
    (
        messageBox ("Tool script not found:\n\n" + scriptName) title:"Step 2 - Model Detailing"
        false
    )
)

fn Horoma_Step2_RebuildRollout =
(
    Horoma_Step2_DestroyRollout()

    rollout Horoma_Step2_Rollout "Step 2 - Model Detailing" width:420 height:480
    (
        label lblLeft "Architecture" pos:[10,10] width:190 height:20
        label lblRight "Landscape" pos:[210,10] width:190 height:20

        label titleOffice "OFFICE" pos:[10,40] width:190 height:20
        label titleHouse "HOUSE" pos:[10,145] width:190 height:20
        label titleSchool "SCHOOL" pos:[10,250] width:190 height:20
        label titleLandscape "LANDSCAPE" pos:[210,40] width:190 height:20
        label titleDetail "DETAIL" pos:[10,355] width:190 height:20

        button btnOfficeWall "OFFICE WALL" pos:[10,70] width:190 height:25 toolTip:"Use this to detail the perimeter walls of office spaces."
        button btnOfficeFloor "OFFICE FLOOR LAYOUT" pos:[10,100] width:190 height:25 toolTip:"Use this to detail office floor plans."

        button btnHouseWall "HOUSE WALL" pos:[10,175] width:190 height:25 toolTip:"Use this to detail the perimeter walls of housing interiors."
        button btnHouseFloor "HOUSE FLOOR LAYOUT" pos:[10,205] width:190 height:25 toolTip:"Use this to detail housing floor plans."

        button btnSchoolWall "SCHOOL WALL" pos:[10,280] width:190 height:25 toolTip:"Use this to detail the perimeter walls of school spaces."
        button btnSchoolFloor "SCHOOL FLOOR LAYOUT" pos:[10,310] width:190 height:25 toolTip:"Use this to detail school floor plans."

        button btnWindowsPrepping "WINDOWS PREPPING" pos:[10,385] width:190 height:25 toolTip:"Select thick glass panels, then use this to convert them into simple splines for the window tool."
        button btnWindows "WINDOWS" pos:[10,415] width:190 height:25 toolTip:"Use this to generate detailed windows from simple splines."

        button btnParkingLayout "PARKING LAYOUT" pos:[210,70] width:190 height:25 toolTip:"Use this to add parking layout detailing."
        button btnRoadMarking "ROAD MARKING" pos:[210,100] width:190 height:25 toolTip:"Use this to add road marking detailing."
        button btnImportBiome "BIOME BASE" pos:[210,130] width:190 height:25 toolTip:"Use this to add the base landscape biome setup."

        label sep1 "" pos:[10,62] width:190 height:2
        label sep2 "" pos:[10,167] width:190 height:2
        label sep3 "" pos:[10,272] width:190 height:2
        label sep4 "" pos:[210,62] width:190 height:2
        label sep5 "" pos:[10,377] width:190 height:2

        on btnOfficeWall pressed do ::Horoma_Step2_MergeAsset "Horoma_RC_office_wall.max" "Office Wall"
        on btnOfficeFloor pressed do ::Horoma_Step2_MergeAsset "Horoma_RC_office_floor_layout.max" "Office Floor Layout"

        on btnHouseWall pressed do ::Horoma_Step2_MergeAsset "Horoma_RC_housing_wall.max" "House Wall"
        on btnHouseFloor pressed do ::Horoma_Step2_MergeAsset "Horoma_RC_housing_floor_layout.max" "House Floor Layout"

        on btnSchoolWall pressed do ::Horoma_Step2_MergeAsset "Horoma_RC_school_wall.max" "School Wall"
        on btnSchoolFloor pressed do ::Horoma_Step2_MergeAsset "Horoma_RC_school_floor_layout.max" "School Floor Layout"

        on btnParkingLayout pressed do ::Horoma_Step2_MergeAsset "Horoma_RC_landscape_parking.max" "Parking Layout"
        on btnRoadMarking pressed do ::Horoma_Step2_MergeAsset "Horoma_RC_landscape_road_marking.max" "Road Marking"
        on btnImportBiome pressed do ::Horoma_Step2_MergeAsset "Horoma_FP_biome_base.max" "Biome Base"

        on btnWindows pressed do ::Horoma_Step2_MergeAsset "Horoma_RC_detail_windows.max" "Windows"
        on btnWindowsPrepping pressed do ::Horoma_Step2_RunTool ::Horoma_Step2_Tool_WindowsPrepping

        on Horoma_Step2_Rollout moved pos do ::Horoma_Step2_DialogPos = pos
    )

    createDialog Horoma_Step2_Rollout pos:Horoma_Step2_DialogPos style:#(#style_titlebar, #style_sysmenu, #style_toolwindow)
)

try
(
    local thisScript = getSourceFileName()
    if thisScript != undefined and thisScript != "" then
    (
        Horoma_Step2_PanelsRoot = pathConfig.normalizePath (getFilenamePath thisScript)
        Horoma_Step2_ToolsRoot = pathConfig.normalizePath (Horoma_Step2_PanelsRoot + "\\..\\Tools")
        Horoma_Step2_AssetsRoot = pathConfig.normalizePath (Horoma_Step2_PanelsRoot + "\\..\\..\\Assets\\Step2")
    )
)
catch()

Horoma_Step2_RebuildRollout()