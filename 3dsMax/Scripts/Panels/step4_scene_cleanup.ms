-- Step 4 - Scene Cleanup
-- V10 panel for From The Ground Up / Horoma Studio
-- Dynamic camera/light management panel with multi-column layout and selection helpers.
-- Dome lights and ARTIFICIAL_LIGHT entries are hidden from the list.
-- Deleting a checked sun also deletes its matching DOME_/Dome_ light.
-- Cameras and lights are sorted alphabetically.

global Horoma_SceneCleanup_Cameras = #()
global Horoma_SceneCleanup_Lights = #()
global Horoma_SceneCleanup_CheckedCameras = #()
global Horoma_SceneCleanup_CheckedLights = #()
global Horoma_SceneCleanup_Rollout
global Horoma_SceneCleanup_DialogPos = [1080,100]

global Horoma_SceneCleanup_DestroyRollout
global Horoma_SceneCleanup_IsValidCameraNode
global Horoma_SceneCleanup_IsValidLightNode
global Horoma_SceneCleanup_IsDisplayableLightNode
global Horoma_SceneCleanup_FindMatchingDomeLight
global Horoma_SceneCleanup_SortNodesByName
global Horoma_SceneCleanup_CompareNodesByName
global Horoma_SceneCleanup_CleanupArrays
global Horoma_SceneCleanup_FetchAllCameras
global Horoma_SceneCleanup_FetchAllLights
global Horoma_SceneCleanup_ClearCameras
global Horoma_SceneCleanup_ClearLights
global Horoma_SceneCleanup_ClearPanel
global Horoma_SceneCleanup_SetCameraChecked
global Horoma_SceneCleanup_SetLightChecked
global Horoma_SceneCleanup_DeleteCheckedCameras
global Horoma_SceneCleanup_DeleteCheckedLights
global Horoma_SceneCleanup_SelectAllCameras
global Horoma_SceneCleanup_DeselectAllCameras
global Horoma_SceneCleanup_InvertCameraSelection
global Horoma_SceneCleanup_SelectAllLights
global Horoma_SceneCleanup_DeselectAllLights
global Horoma_SceneCleanup_InvertLightSelection
global Horoma_SceneCleanup_CloneArray
global Horoma_SceneCleanup_RebuildRollout

global Horoma_SceneCleanup_GetColumnCount
global Horoma_SceneCleanup_GetBlockHeight
global Horoma_SceneCleanup_GetRolloutWidth

fn Horoma_SceneCleanup_DestroyRollout =
(
    try
    (
        if Horoma_SceneCleanup_Rollout != undefined and Horoma_SceneCleanup_Rollout.open do
            Horoma_SceneCleanup_DialogPos = getDialogPos Horoma_SceneCleanup_Rollout
    )
    catch()

    try (destroyDialog Horoma_SceneCleanup_Rollout) catch()
)

fn Horoma_SceneCleanup_IsValidCameraNode node =
(
    if node == undefined then return false
    if not isValidNode node then return false
    if (superClassOf node.baseObject) == Camera then return true
    false
)

fn Horoma_SceneCleanup_IsValidLightNode node =
(
    if node == undefined then return false
    if not isValidNode node then return false
    if (superClassOf node.baseObject) == Light then return true
    false
)

fn Horoma_SceneCleanup_IsDisplayableLightNode node =
(
    if not Horoma_SceneCleanup_IsValidLightNode node then return false

    local upperName = toUpper (node.name as string)

    if matchPattern upperName pattern:"DOME_*" then return false
    if matchPattern upperName pattern:"ARTIFICIAL_LIGHT*" then return false

    true
)

fn Horoma_SceneCleanup_FindMatchingDomeLight sunNode =
(
    if sunNode == undefined then return undefined
    if not isValidNode sunNode then return undefined

    local domeNameUpper = "DOME_" + sunNode.name
    local domeNameMixed = "Dome_" + sunNode.name

    for obj in lights do
    (
        if isValidNode obj then
        (
            if (obj.name == domeNameUpper) or (obj.name == domeNameMixed) then return obj
        )
    )

    undefined
)

fn Horoma_SceneCleanup_CompareNodesByName a b =
(
    if a == undefined and b == undefined then return 0
    if a == undefined then return -1
    if b == undefined then return 1

    local an = toLower (a.name as string)
    local bn = toLower (b.name as string)

    if an < bn then -1
    else if an > bn then 1
    else 0
)

fn Horoma_SceneCleanup_SortNodesByName nodeArray =
(
    if nodeArray == undefined then return #()
    if classOf nodeArray != Array then return #()
    if nodeArray.count < 2 then return nodeArray

    qsort nodeArray Horoma_SceneCleanup_CompareNodesByName
    nodeArray
)

fn Horoma_SceneCleanup_CloneArray src =
(
    local dst = #()
    if src == undefined then return dst
    if classOf src != Array then return dst
    for item in src do append dst item
    dst
)

fn Horoma_SceneCleanup_CleanupArrays =
(
    local cleanCameras = #()
    for c in Horoma_SceneCleanup_Cameras do
    (
        if Horoma_SceneCleanup_IsValidCameraNode c do if (findItem cleanCameras c) == 0 do append cleanCameras c
    )
    Horoma_SceneCleanup_Cameras = cleanCameras
    Horoma_SceneCleanup_SortNodesByName Horoma_SceneCleanup_Cameras

    local cleanLights = #()
    for l in Horoma_SceneCleanup_Lights do
    (
        if Horoma_SceneCleanup_IsDisplayableLightNode l do if (findItem cleanLights l) == 0 do append cleanLights l
    )
    Horoma_SceneCleanup_Lights = cleanLights
    Horoma_SceneCleanup_SortNodesByName Horoma_SceneCleanup_Lights

    local cleanCheckedCameras = #()
    if classOf Horoma_SceneCleanup_CheckedCameras != Array do Horoma_SceneCleanup_CheckedCameras = #()
    for c in Horoma_SceneCleanup_CheckedCameras do
    (
        if Horoma_SceneCleanup_IsValidCameraNode c do if (findItem Horoma_SceneCleanup_Cameras c) != 0 do append cleanCheckedCameras c
    )
    Horoma_SceneCleanup_CheckedCameras = cleanCheckedCameras

    local cleanCheckedLights = #()
    if classOf Horoma_SceneCleanup_CheckedLights != Array do Horoma_SceneCleanup_CheckedLights = #()
    for l in Horoma_SceneCleanup_CheckedLights do
    (
        if Horoma_SceneCleanup_IsDisplayableLightNode l do if (findItem Horoma_SceneCleanup_Lights l) != 0 do append cleanCheckedLights l
    )
    Horoma_SceneCleanup_CheckedLights = cleanCheckedLights
)

fn Horoma_SceneCleanup_FetchAllCameras =
(
    Horoma_SceneCleanup_Cameras = #()
    Horoma_SceneCleanup_CheckedCameras = #()
    for obj in cameras do if Horoma_SceneCleanup_IsValidCameraNode obj do append Horoma_SceneCleanup_Cameras obj
    Horoma_SceneCleanup_SortNodesByName Horoma_SceneCleanup_Cameras
    Horoma_SceneCleanup_RebuildRollout()
)

fn Horoma_SceneCleanup_FetchAllLights =
(
    Horoma_SceneCleanup_Lights = #()
    Horoma_SceneCleanup_CheckedLights = #()
    for obj in lights do if Horoma_SceneCleanup_IsDisplayableLightNode obj do append Horoma_SceneCleanup_Lights obj
    Horoma_SceneCleanup_SortNodesByName Horoma_SceneCleanup_Lights
    Horoma_SceneCleanup_RebuildRollout()
)

fn Horoma_SceneCleanup_ClearCameras =
(
    Horoma_SceneCleanup_Cameras = #()
    Horoma_SceneCleanup_CheckedCameras = #()
    Horoma_SceneCleanup_RebuildRollout()
)

fn Horoma_SceneCleanup_ClearLights =
(
    Horoma_SceneCleanup_Lights = #()
    Horoma_SceneCleanup_CheckedLights = #()
    Horoma_SceneCleanup_RebuildRollout()
)

fn Horoma_SceneCleanup_ClearPanel =
(
    Horoma_SceneCleanup_Cameras = #()
    Horoma_SceneCleanup_Lights = #()
    Horoma_SceneCleanup_CheckedCameras = #()
    Horoma_SceneCleanup_CheckedLights = #()
    Horoma_SceneCleanup_RebuildRollout()
)

fn Horoma_SceneCleanup_SetCameraChecked camNode isChecked =
(
    if not Horoma_SceneCleanup_IsValidCameraNode camNode then return false
    if classOf Horoma_SceneCleanup_CheckedCameras != Array do Horoma_SceneCleanup_CheckedCameras = #()
    local idx = findItem Horoma_SceneCleanup_CheckedCameras camNode
    if isChecked then
    (
        if idx == 0 do append Horoma_SceneCleanup_CheckedCameras camNode
    )
    else
    (
        if idx != 0 do deleteItem Horoma_SceneCleanup_CheckedCameras idx
    )
    true
)

fn Horoma_SceneCleanup_SetLightChecked lightNode isChecked =
(
    if not Horoma_SceneCleanup_IsDisplayableLightNode lightNode then return false
    if classOf Horoma_SceneCleanup_CheckedLights != Array do Horoma_SceneCleanup_CheckedLights = #()
    local idx = findItem Horoma_SceneCleanup_CheckedLights lightNode
    if isChecked then
    (
        if idx == 0 do append Horoma_SceneCleanup_CheckedLights lightNode
    )
    else
    (
        if idx != 0 do deleteItem Horoma_SceneCleanup_CheckedLights idx
    )
    true
)

fn Horoma_SceneCleanup_SelectAllCameras =
(
    Horoma_SceneCleanup_CleanupArrays()
    Horoma_SceneCleanup_CheckedCameras = Horoma_SceneCleanup_CloneArray Horoma_SceneCleanup_Cameras
    Horoma_SceneCleanup_RebuildRollout()
)

fn Horoma_SceneCleanup_DeselectAllCameras =
(
    Horoma_SceneCleanup_CheckedCameras = #()
    Horoma_SceneCleanup_RebuildRollout()
)

fn Horoma_SceneCleanup_InvertCameraSelection =
(
    Horoma_SceneCleanup_CleanupArrays()
    local newChecked = #()
    for camNode in Horoma_SceneCleanup_Cameras do
    (
        if (findItem Horoma_SceneCleanup_CheckedCameras camNode) == 0 do append newChecked camNode
    )
    Horoma_SceneCleanup_CheckedCameras = newChecked
    Horoma_SceneCleanup_RebuildRollout()
)

fn Horoma_SceneCleanup_SelectAllLights =
(
    Horoma_SceneCleanup_CleanupArrays()
    Horoma_SceneCleanup_CheckedLights = Horoma_SceneCleanup_CloneArray Horoma_SceneCleanup_Lights
    Horoma_SceneCleanup_RebuildRollout()
)

fn Horoma_SceneCleanup_DeselectAllLights =
(
    Horoma_SceneCleanup_CheckedLights = #()
    Horoma_SceneCleanup_RebuildRollout()
)

fn Horoma_SceneCleanup_InvertLightSelection =
(
    Horoma_SceneCleanup_CleanupArrays()
    local newChecked = #()
    for lightNode in Horoma_SceneCleanup_Lights do
    (
        if (findItem Horoma_SceneCleanup_CheckedLights lightNode) == 0 do append newChecked lightNode
    )
    Horoma_SceneCleanup_CheckedLights = newChecked
    Horoma_SceneCleanup_RebuildRollout()
)

fn Horoma_SceneCleanup_DeleteCheckedCameras =
(
    Horoma_SceneCleanup_CleanupArrays()
    if Horoma_SceneCleanup_CheckedCameras.count == 0 then
    (
        messageBox "No cameras are checked for deletion." title:"Scene Cleanup"
        return false
    )

    local doDelete = queryBox ("Delete " + Horoma_SceneCleanup_CheckedCameras.count as string + " checked camera(s)?") title:"Scene Cleanup"
    if doDelete then
    (
        for i = Horoma_SceneCleanup_CheckedCameras.count to 1 by -1 do
        (
            local camNode = Horoma_SceneCleanup_CheckedCameras[i]
            if Horoma_SceneCleanup_IsValidCameraNode camNode do delete camNode
        )

        Horoma_SceneCleanup_CheckedCameras = #()
        Horoma_SceneCleanup_RebuildRollout()
        true
    )
    else false
)

fn Horoma_SceneCleanup_DeleteCheckedLights =
(
    Horoma_SceneCleanup_CleanupArrays()
    if Horoma_SceneCleanup_CheckedLights.count == 0 then
    (
        messageBox "No lights are checked for deletion." title:"Scene Cleanup"
        return false
    )

    local cascadeDomes = #()
    for lightNode in Horoma_SceneCleanup_CheckedLights do
    (
        local domeNode = Horoma_SceneCleanup_FindMatchingDomeLight lightNode
        if domeNode != undefined do
        (
            if (findItem cascadeDomes domeNode) == 0 do append cascadeDomes domeNode
        )
    )

    local prompt = "Delete " + Horoma_SceneCleanup_CheckedLights.count as string + " checked light(s)?"
    if cascadeDomes.count > 0 do
        prompt += "\n\nMatching dome lights will also be deleted: " + cascadeDomes.count as string

    local doDelete = queryBox prompt title:"Scene Cleanup"
    if doDelete then
    (
        for domeNode in cascadeDomes do
        (
            if isValidNode domeNode do delete domeNode
        )

        for i = Horoma_SceneCleanup_CheckedLights.count to 1 by -1 do
        (
            local lightNode = Horoma_SceneCleanup_CheckedLights[i]
            if Horoma_SceneCleanup_IsValidLightNode lightNode do delete lightNode
        )

        Horoma_SceneCleanup_CheckedLights = #()
        Horoma_SceneCleanup_RebuildRollout()
        true
    )
    else false
)

fn Horoma_SceneCleanup_GetColumnCount itemCount =
(
    if itemCount > 96 then 5
    else if itemCount > 72 then 4
    else if itemCount > 36 then 3
    else if itemCount > 18 then 2
    else 1
)

fn Horoma_SceneCleanup_GetBlockHeight itemCount columns =
(
    if itemCount <= 0 then 82
    else
    (
        local rows = ((itemCount - 1) / columns) + 1
        (rows * 28 + 112)
    )
)

fn Horoma_SceneCleanup_GetRolloutWidth camColumns lightColumns =
(
    local maxColumns = amax #(camColumns, lightColumns)
    local baseWidth = 480
    local extraPerColumn = 220
    baseWidth + ((maxColumns - 1) * extraPerColumn)
)

fn Horoma_SceneCleanup_RebuildRollout =
(
    Horoma_SceneCleanup_DestroyRollout()
    Horoma_SceneCleanup_CleanupArrays()

    local cameraCount = Horoma_SceneCleanup_Cameras.count
    local lightCount = Horoma_SceneCleanup_Lights.count

    local cameraColumns = Horoma_SceneCleanup_GetColumnCount cameraCount
    local lightColumns = Horoma_SceneCleanup_GetColumnCount lightCount

    local rolloutWidth = Horoma_SceneCleanup_GetRolloutWidth cameraColumns lightColumns
    local innerWidth = rolloutWidth - 20
    local headerButtonWidth = (innerWidth - 30) / 2

    local itemColumnWidth = 210
    local labelWidth = 124
    local helperButtonWidth = (innerWidth - 40) / 3
    local headerTop = 78
    local headerHeight = 54

    local cameraBlockHeight = Horoma_SceneCleanup_GetBlockHeight cameraCount cameraColumns
    local cameraTop = headerTop + headerHeight + 14

    local lightBlockHeight = Horoma_SceneCleanup_GetBlockHeight lightCount lightColumns
    local lightTop = cameraTop + cameraBlockHeight + 14

    local footerTop = lightTop + lightBlockHeight + 14
    local footerHeight = 54
    local rolloutHeight = footerTop + footerHeight + 18

    local rolloutDef = "rollout Horoma_SceneCleanup_Rollout \"Step 4 - Scene Cleanup\" width:" + rolloutWidth as string + " height:" + rolloutHeight as string + "\n"
    rolloutDef += "(\n"
    rolloutDef += " on Horoma_SceneCleanup_Rollout moved pos do ::Horoma_SceneCleanup_DialogPos = pos\n"
    rolloutDef += " label lblTitle \"Step 4 - Scene Cleanup\" pos:[10,10] width:" + (rolloutWidth - 30) as string + " height:22\n"
    rolloutDef += " label lblDesc1 \"Fetch cameras and lights in the scene, tick what you want to remove,\" pos:[10,32] width:" + (rolloutWidth - 30) as string + " height:16\n"
    rolloutDef += " label lblDesc2 \"Dome lights and artificial lights are hidden; matching domes delete with suns.\" pos:[10,48] width:" + (rolloutWidth - 30) as string + " height:16\n"

    rolloutDef += " groupBox grpMain \"Fetch\" pos:[10," + headerTop as string + "] width:" + innerWidth as string + " height:" + headerHeight as string + "\n"
    rolloutDef += " button btnFetchCameras \"Fetch All Cameras\" pos:[20," + (headerTop + 24) as string + "] width:" + headerButtonWidth as string + " height:24 toolTip:\"Fetch all cameras in the scene and list them in this panel.\"\n"
    rolloutDef += " button btnFetchLights \"Fetch All Lights\" pos:[" + (30 + headerButtonWidth) as string + "," + (headerTop + 24) as string + "] width:" + headerButtonWidth as string + " height:24 toolTip:\"Fetch all visible lights in the scene and list them in this panel.\"\n"

    rolloutDef += " groupBox grpCameras \"Cameras\" pos:[10," + cameraTop as string + "] width:" + innerWidth as string + " height:" + cameraBlockHeight as string + "\n"
    rolloutDef += " button btnDeleteCheckedCameras \"Delete Checked Cameras\" pos:[20," + (cameraTop + 24) as string + "] width:" + headerButtonWidth as string + " height:20 toolTip:\"Delete all checked cameras from the scene.\"\n"
    rolloutDef += " button btnClearCameras \"Clear Cameras\" pos:[" + (30 + headerButtonWidth) as string + "," + (cameraTop + 24) as string + "] width:" + headerButtonWidth as string + " height:20 toolTip:\"Clear the camera list from this panel without deleting anything from the scene.\"\n"
    rolloutDef += " button btnSelectAllCameras \"Select All\" pos:[20," + (cameraTop + 48) as string + "] width:" + helperButtonWidth as string + " height:20 toolTip:\"Check all cameras in this list.\"\n"
    rolloutDef += " button btnDeselectAllCameras \"Deselect All\" pos:[" + (30 + helperButtonWidth) as string + "," + (cameraTop + 48) as string + "] width:" + helperButtonWidth as string + " height:20 toolTip:\"Uncheck all cameras in this list.\"\n"
    rolloutDef += " button btnInvertCameras \"Invert Selection\" pos:[" + (40 + helperButtonWidth * 2) as string + "," + (cameraTop + 48) as string + "] width:" + helperButtonWidth as string + " height:20 toolTip:\"Reverse the checked state of all cameras in this list.\"\n"

    if cameraCount == 0 then
    (
        rolloutDef += " label lblNoCameras \"No cameras fetched.\" pos:[20," + (cameraTop + 76) as string + "] width:" + (innerWidth - 30) as string + " height:16\n"
    )
    else
    (
        local listTop = cameraTop + 80
        for i = 1 to cameraCount do
        (
            local camNode = Horoma_SceneCleanup_Cameras[i]
            local safeName = substituteString camNode.name "\"" "'"
            local isChecked = if (findItem Horoma_SceneCleanup_CheckedCameras camNode) != 0 then "true" else "false"
            local colIndex = mod (i - 1) cameraColumns
            local rowIndex = (i - 1) / cameraColumns
            local baseX = 22 + (colIndex * itemColumnWidth)
            local y = listTop + (rowIndex * 28)

            rolloutDef += " checkbox chkCam" + i as string + " \"\" pos:[" + baseX as string + "," + y as string + "] width:18 height:16 checked:" + isChecked + " toolTip:\"Check this camera so it can be deleted.\"\n"
            rolloutDef += " button btnSelectCam" + i as string + " \"[]\" pos:[" + (baseX + 20) as string + "," + (y - 2) as string + "] width:24 height:18 toolTip:\"Select this camera in the scene.\"\n"
            rolloutDef += " label lblCam" + i as string + " \"" + safeName + "\" pos:[" + (baseX + 52) as string + "," + y as string + "] width:" + labelWidth as string + " height:16\n"
        )
    )

    rolloutDef += " groupBox grpLights \"Lights\" pos:[10," + lightTop as string + "] width:" + innerWidth as string + " height:" + lightBlockHeight as string + "\n"
    rolloutDef += " button btnDeleteCheckedLights \"Delete Checked Lights\" pos:[20," + (lightTop + 24) as string + "] width:" + headerButtonWidth as string + " height:20 toolTip:\"Delete all checked lights from the scene. Matching dome lights will also be deleted.\"\n"
    rolloutDef += " button btnClearLights \"Clear Lights\" pos:[" + (30 + headerButtonWidth) as string + "," + (lightTop + 24) as string + "] width:" + headerButtonWidth as string + " height:20 toolTip:\"Clear the light list from this panel without deleting anything from the scene.\"\n"
    rolloutDef += " button btnSelectAllLights \"Select All\" pos:[20," + (lightTop + 48) as string + "] width:" + helperButtonWidth as string + " height:20 toolTip:\"Check all lights in this list.\"\n"
    rolloutDef += " button btnDeselectAllLights \"Deselect All\" pos:[" + (30 + helperButtonWidth) as string + "," + (lightTop + 48) as string + "] width:" + helperButtonWidth as string + " height:20 toolTip:\"Uncheck all lights in this list.\"\n"
    rolloutDef += " button btnInvertLights \"Invert Selection\" pos:[" + (40 + helperButtonWidth * 2) as string + "," + (lightTop + 48) as string + "] width:" + helperButtonWidth as string + " height:20 toolTip:\"Reverse the checked state of all lights in this list.\"\n"

    if lightCount == 0 then
    (
        rolloutDef += " label lblNoLights \"No lights fetched.\" pos:[20," + (lightTop + 76) as string + "] width:" + (innerWidth - 30) as string + " height:16\n"
    )
    else
    (
        local listTop = lightTop + 80
        for i = 1 to lightCount do
        (
            local lightNode = Horoma_SceneCleanup_Lights[i]
            local safeName = substituteString lightNode.name "\"" "'"
            local isChecked = if (findItem Horoma_SceneCleanup_CheckedLights lightNode) != 0 then "true" else "false"
            local colIndex = mod (i - 1) lightColumns
            local rowIndex = (i - 1) / lightColumns
            local baseX = 22 + (colIndex * itemColumnWidth)
            local y = listTop + (rowIndex * 28)

            rolloutDef += " checkbox chkLight" + i as string + " \"\" pos:[" + baseX as string + "," + y as string + "] width:18 height:16 checked:" + isChecked + " toolTip:\"Check this light so it can be deleted.\"\n"
            rolloutDef += " button btnSelectLight" + i as string + " \"[]\" pos:[" + (baseX + 20) as string + "," + (y - 2) as string + "] width:24 height:18 toolTip:\"Select this light in the scene.\"\n"
            rolloutDef += " label lblLight" + i as string + " \"" + safeName + "\" pos:[" + (baseX + 52) as string + "," + y as string + "] width:" + labelWidth as string + " height:16\n"
        )
    )

    rolloutDef += " groupBox grpFooter \"Panel\" pos:[10," + footerTop as string + "] width:" + innerWidth as string + " height:" + footerHeight as string + "\n"
    rolloutDef += " button btnClearPanel \"Clear Panel\" pos:[20," + (footerTop + 24) as string + "] width:" + (innerWidth - 30) as string + " height:24 toolTip:\"Clear both lists from this panel without deleting anything from the scene.\"\n"

    rolloutDef += "\n"
    rolloutDef += " on btnFetchCameras pressed do ::Horoma_SceneCleanup_FetchAllCameras()\n"
    rolloutDef += " on btnFetchLights pressed do ::Horoma_SceneCleanup_FetchAllLights()\n"
    rolloutDef += " on btnDeleteCheckedCameras pressed do ::Horoma_SceneCleanup_DeleteCheckedCameras()\n"
    rolloutDef += " on btnDeleteCheckedLights pressed do ::Horoma_SceneCleanup_DeleteCheckedLights()\n"
    rolloutDef += " on btnClearCameras pressed do ::Horoma_SceneCleanup_ClearCameras()\n"
    rolloutDef += " on btnClearLights pressed do ::Horoma_SceneCleanup_ClearLights()\n"
    rolloutDef += " on btnClearPanel pressed do ::Horoma_SceneCleanup_ClearPanel()\n"
    rolloutDef += " on btnSelectAllCameras pressed do ::Horoma_SceneCleanup_SelectAllCameras()\n"
    rolloutDef += " on btnDeselectAllCameras pressed do ::Horoma_SceneCleanup_DeselectAllCameras()\n"
    rolloutDef += " on btnInvertCameras pressed do ::Horoma_SceneCleanup_InvertCameraSelection()\n"
    rolloutDef += " on btnSelectAllLights pressed do ::Horoma_SceneCleanup_SelectAllLights()\n"
    rolloutDef += " on btnDeselectAllLights pressed do ::Horoma_SceneCleanup_DeselectAllLights()\n"
    rolloutDef += " on btnInvertLights pressed do ::Horoma_SceneCleanup_InvertLightSelection()\n"

    if cameraCount > 0 then
    (
        for i = 1 to cameraCount do
        (
            rolloutDef += " on chkCam" + i as string + " changed state do ::Horoma_SceneCleanup_SetCameraChecked ::Horoma_SceneCleanup_Cameras[" + i as string + "] state\n"
            rolloutDef += " on btnSelectCam" + i as string + " pressed do select ::Horoma_SceneCleanup_Cameras[" + i as string + "]\n"
        )
    )

    if lightCount > 0 then
    (
        for i = 1 to lightCount do
        (
            rolloutDef += " on chkLight" + i as string + " changed state do ::Horoma_SceneCleanup_SetLightChecked ::Horoma_SceneCleanup_Lights[" + i as string + "] state\n"
            rolloutDef += " on btnSelectLight" + i as string + " pressed do select ::Horoma_SceneCleanup_Lights[" + i as string + "]\n"
        )
    )

    rolloutDef += ")\n"

    execute rolloutDef
    createDialog Horoma_SceneCleanup_Rollout pos:Horoma_SceneCleanup_DialogPos style:#(#style_titlebar, #style_sysmenu, #style_toolwindow)
)

Horoma_SceneCleanup_RebuildRollout()