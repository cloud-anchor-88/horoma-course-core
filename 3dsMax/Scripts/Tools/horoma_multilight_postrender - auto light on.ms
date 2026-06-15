-- Horoma Studio - MultiLight Post-Render Export
-- Final simplified version:
-- - Forces all LightMix entries ON.
-- - Uses multipliers to isolate scenarios.
-- - Keeps Rest multiplier at 0.
-- - No wait logic.
-- - Saves JPG output.

lmix = (vfbControl #getLayerMgr)[1].lightmixlayer
allProps = lmix.propertyNames
print "Starting the script..."

filteredProps = for propName in allProps where (matchPattern (propName as string) pattern:"*lmElem_on_*") collect (substituteString (propName as string) "lmElem_on_" "")

domelights = #()
hdris = #()
sunlights = #()
artificialLights = #()
constants = #("All", "Environment", "Rest")

print "Categorizing properties..."
for prop in filteredProps do
(
    if (matchPattern prop pattern:"SUN_*") then
        append sunlights prop
    else if (matchPattern prop pattern:"DOME_*") or (matchPattern prop pattern:"Dome_*") then
        append domelights prop
    else if (matchPattern prop pattern:"HDRI_*") then
        append hdris prop
    else if (matchPattern prop pattern:"ARTIFICIAL_LIGHT*") then
        append artificialLights prop
)

sort sunlights
sort domelights
sort hdris
sort artificialLights

combinations = #()

fn hs_appendScenarioIfUnique combos scenario =
(
    local alreadyExists = false
    for existing in combos while not alreadyExists do
    (
        if existing.count == scenario.count then
        (
            local same = true
            for i = 1 to scenario.count while same do if existing[i] != scenario[i] then same = false
            if same then alreadyExists = true
        )
    )
    if not alreadyExists do append combos scenario
)

fn hs_addArtificialVariants combos baseScenario artificialArray =
(
    hs_appendScenarioIfUnique combos baseScenario
    for art in artificialArray do hs_appendScenarioIfUnique combos (baseScenario + #(art))
)

fn hs_artificialLabel artificialArray scenario =
(
    local foundArtificial = #()
    for art in artificialArray do if (findItem scenario art) > 0 then append foundArtificial art
    if foundArtificial.count == 0 then "" else if foundArtificial.count == 1 then "+" + foundArtificial[1] else "+ARTIFICIAL_SET"
)

fn hs_labelFromScenario artificialArray scenario =
(
    local domeName = undefined
    local hdriName = undefined
    local sunName = undefined
    for item in scenario do
    (
        if (matchPattern item pattern:"DOME_*") or (matchPattern item pattern:"Dome_*") then domeName = item
        else if (matchPattern item pattern:"HDRI_*") then hdriName = item
        else if (matchPattern item pattern:"SUN_*") then sunName = item
    )

    local label = ""
    if hdriName != undefined then label = hdriName else if domeName != undefined and sunName != undefined then label = domeName + "+SUN" else label = "Scenario"
    label += hs_artificialLabel artificialArray scenario
    label
)

fn hs_findMatchingDome domes sunName =
(
    local domeUpper = "DOME_" + sunName
    local domeTitle = "Dome_" + sunName
    if (findItem domes domeUpper) > 0 then domeUpper else if (findItem domes domeTitle) > 0 then domeTitle else undefined
)

for hdri in hdris do hs_addArtificialVariants combinations (constants + #(hdri)) artificialLights
for sun in sunlights do
(
    local correspondingDomeName = hs_findMatchingDome domelights sun
    if correspondingDomeName != undefined then hs_addArtificialVariants combinations (constants + #(correspondingDomeName, sun)) artificialLights
)

fn hs_ensureTrailingBackslash p =
(
    if p == undefined then return ""
    if p == "" then return ""
    if ((substring p p.count 1) != "\\") then (p + "\\") else p
)

fn hs_getOutputFolder =
(
    local baseFolder = ""
    if (isProperty renderers.current #output_rawFileName) then if (renderers.current.output_rawFileName != undefined) then if (renderers.current.output_rawFileName != "") then baseFolder = getFilenamePath renderers.current.output_rawFileName
    if baseFolder == "" then if (isProperty renderers.current #separateFilesPath) then if (renderers.current.separateFilesPath != undefined) then if (renderers.current.separateFilesPath != "") then baseFolder = renderers.current.separateFilesPath
    if baseFolder == "" then if rendOutputFilename != undefined then if rendOutputFilename != "" then baseFolder = getFilenamePath rendOutputFilename
    if baseFolder == "" then if maxFilePath != undefined then if maxFilePath != "" then baseFolder = maxFilePath
    if baseFolder == "" then baseFolder = getDir #renderoutput
    baseFolder = hs_ensureTrailingBackslash baseFolder
    local finalFolder = baseFolder + "Lightmix Script\\Output\\"
    if not doesDirectoryExist finalFolder do makeDir finalFolder all:true
    finalFolder
)

fn saveScenario scenario =
(
    for prop in filteredProps do
    (
        local onPropertyName = ("lmElem_on_" + prop) as name
        local multiplierPropertyName = ("lmElem_mult_" + prop) as name

        if isProperty lmix onPropertyName do setProperty lmix onPropertyName true

        if findItem scenario prop != 0 then
        (
            if isProperty lmix multiplierPropertyName do setProperty lmix multiplierPropertyName 1
        )
        else
        (
            if isProperty lmix multiplierPropertyName do setProperty lmix multiplierPropertyName 0
        )
    )

    if isProperty lmix #lmElem_on_All do setProperty lmix #lmElem_on_All true
    if isProperty lmix #lmElem_on_Environment do setProperty lmix #lmElem_on_Environment true
    if isProperty lmix #lmElem_on_Rest do setProperty lmix #lmElem_on_Rest true

    if isProperty lmix #lmElem_mult_All do setProperty lmix #lmElem_mult_All 1
    if isProperty lmix #lmElem_mult_Environment do setProperty lmix #lmElem_mult_Environment 1
    if isProperty lmix #lmElem_mult_Rest do setProperty lmix #lmElem_mult_Rest 0

    local fileName = stringStream ""
    local scenarioLabel = hs_labelFromScenario artificialLights scenario
    activeCam = viewport.getCamera()
    if activeCam != undefined then format "%__%" activeCam.name scenarioLabel to:fileName else format "Perspective__%" scenarioLabel to:fileName

    local outputFolder = hs_getOutputFolder()
    local outputPath = outputFolder + (fileName as string) + ".jpg"
    print ("Saving: " + outputPath)
    vfbControl #saveimage outputPath
)

for scenario in combinations do saveScenario scenario