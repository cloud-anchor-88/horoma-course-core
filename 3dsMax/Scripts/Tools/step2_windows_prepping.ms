/* 
  Window rectangles to BASE WINDOWS spline (robust version)
  - Works in any system units (2 cm weld, 1000 cm^2 area)
*/

global WINDOW_TARGET_AREA_CM2 = 1000.0

fn getWindowMinAreaFromSystemUnits =
(
    case units.SystemType of
    (
        #US :
        (
            local cmPerInch = 2.54
            local inPerCm   = 1.0 / cmPerInch
            local in2PerCm2 = inPerCm * inPerCm
            WINDOW_TARGET_AREA_CM2 * in2PerCm2
        )
        #Feet :
        (
            local cmPerFoot = 30.48
            local ftPerCm   = 1.0 / cmPerFoot
            local ft2PerCm2 = ftPerCm * ftPerCm
            WINDOW_TARGET_AREA_CM2 * ft2PerCm2
        )
        #Millimeters :
        (
            local mmPerCm = 10.0
            local mm2PerCm2 = mmPerCm * mmPerCm
            WINDOW_TARGET_AREA_CM2 * mm2PerCm2
        )
        #Centimeters :
        (
            WINDOW_TARGET_AREA_CM2
        )
        #Meters :
        (
            local cmPerM  = 100.0
            local mPerCm  = 1.0 / cmPerM
            local m2PerCm2 = mPerCm * mPerCm
            WINDOW_TARGET_AREA_CM2 * m2PerCm2
        )
        default: WINDOW_TARGET_AREA_CM2
    )
)

fn get2cmInSystemUnits =
(
    local cmValue = 2.0
    case units.SystemType of
    (
        #US :
        (
            local cmPerInch = 2.54
            local inPerCm   = 1.0 / cmPerInch
            cmValue * inPerCm
        )
        #Feet :
        (
            local cmPerFoot = 30.48
            local ftPerCm   = 1.0 / cmPerFoot
            cmValue * ftPerCm
        )
        #Millimeters :
        (
            local mmPerCm = 10.0
            cmValue * mmPerCm
        )
        #Centimeters :
        (
            cmValue
        )
        #Meters :
        (
            local cmPerM = 100.0
            local mPerCm = 1.0 / cmPerM
            cmValue * mPerCm
        )
        default: cmValue
    )
)

fn ensureEditablePoly n =
(
    if superclassof n == GeometryClass then
    (
        if classof n.baseObject != Editable_Poly do convertToPoly n
        n
    )
    else undefined
)

fn getFaceArea n f = polyop.getFaceArea n f

fn getElementsFaceSets node =
(
    local numFaces = polyop.getNumFaces node
    local allFaces = #{1..numFaces}
    local processed = #{}
    local elements = #()

    while processed != allFaces do
    (
        local seed = 0
        for f = 1 to numFaces while seed == 0 do
            if not processed[f] do seed = f
        if seed == 0 then exit

        local elem = #{seed}
        local lastCount = 0

        while elem.numberSet != lastCount do
        (
            lastCount = elem.numberSet
            local elemEdges  = polyop.getEdgesUsingFace node elem
            local growFaces  = polyop.getFacesUsingEdge node elemEdges
            elem = elem + growFaces
        )

        processed = processed + elem
        append elements elem
    )
    elements
)

fn getTwoLargestFacesInfo node faceSet =
(
    local faces = faceSet as array
    local count = faces.count
    if count == 0 then return undefined

    local best1Face = faces[1]
    local best1Area = getFaceArea node best1Face
    local best2Face = undefined
    local best2Area = 0.0

    for i = 2 to count do
    (
        local f = faces[i]
        local a = getFaceArea node f
        if a > best1Area then
        (
            best2Face = best1Face
            best2Area = best1Area
            best1Face = f
            best1Area = a
        )
        else if a > best2Area do
        (
            best2Face = f
            best2Area = a
        )
    )

    #(best1Face, best1Area, best2Face, best2Area)
)

fn selectLargestFacePerElement node =
(
    local minArea = getWindowMinAreaFromSystemUnits()
    local elems   = getElementsFaceSets node
    local finalSel = #{}

    for elemFaces in elems do
    (
        local info = getTwoLargestFacesInfo node elemFaces
        if info != undefined do
        (
            local f1 = info[1]
            local a1 = info[2]
            if a1 >= minArea do finalSel[f1] = true
        )
    )

    polyop.setFaceSelection node finalSel
    finalSel
)

fn createShapeFromCurrentEdges node shapeName:"WindowRect_" =
(
    local shp = undefined
    with redraw off
    (
        local selEdges = polyop.getEdgeSelection node
        if not selEdges.isEmpty do
            shp = polyop.createShape node selEdges smooth:false name:shapeName node:node
    )
    shp
)

fn weldSplineVerts node tol =
(
    if isValidNode node do
    (
        convertToSplineShape node
        weldSpline node tol
        updateShape node
    )
)

fn attachShapesToSingle shapes name:"BASE WINDOWS" =
(
    if shapes.count == 0 then undefined
    else
    (
        local master = shapes[1]
        convertToSplineShape master
        for i = 2 to shapes.count do
        (
            local s = shapes[i]
            if isValidNode s do
            (
                convertToSplineShape s
                master = attachShape master s
            )
        )
        if isValidNode master do master.name = name
        master
    )
)

fn buildBaseWindowSplinesFromSelection =
(
    if selection.count == 0 then
    (
        messageBox "Select one or more Editable Poly glazing objects."
        return()
    )

    -- track new shapes by handle so we know what was created this run
    local beforeHandles = for o in objects collect getHandleByAnim o

    for n in selection do
    (
        local p = ensureEditablePoly n
        if p == undefined then continue

        local faceSel = selectLargestFacePerElement p
        if faceSel.isEmpty then continue

        local edges = polyop.getEdgesUsingFace p faceSel
        polyop.setEdgeSelection p edges

        createShapeFromCurrentEdges p shapeName:(p.name + "_win")
    )

    -- collect shapes created in this run
    local newShapes = #()
    for o in objects do
    (
        local h = getHandleByAnim o
        if findItem beforeHandles h == 0 and (superClassOf o == shape) do
            append newShapes o
    )

    if newShapes.count == 0 then
    (
        messageBox "No valid window faces found to build splines."
        return()
    )

    local weldTol = get2cmInSystemUnits()
    for s in newShapes do weldSplineVerts s weldTol

    local master = undefined
    if newShapes.count == 1 then
    (
        master = newShapes[1]
        master.name = "BASE WINDOWS"
    )
    else
    (
        master = attachShapesToSingle newShapes name:"BASE WINDOWS"
    )

    if isValidNode master then
    (
        select master
        format "BASE WINDOWS created from % shapes, weldTol=%.\n" newShapes.count weldTol
    )
)

buildBaseWindowSplinesFromSelection()