-- Accent Light
-- Creates a targeted V-Ray disc light above the first selected object.

fn Horoma_CreateAccentLight =
(
    if selection.count == 0 then
    (
        messageBox "Please select an object first." title:"Accent Light"
        return undefined
    )

    local targetObj = selection[1]
    if not isValidNode targetObj then
    (
        messageBox "The selected object is not valid." title:"Accent Light"
        return undefined
    )

    local bb = undefined
    try (bb = nodeGetBoundingBox targetObj (matrix3 1)) catch()

    if bb == undefined or bb.count < 2 then
    (
        messageBox "Could not read the selected object's bounding box." title:"Accent Light"
        return undefined
    )

    local objMin = bb[1]
    local objMax = bb[2]

    local objWidth = objMax.x - objMin.x
    local objDepth = objMax.y - objMin.y
    local objHeight = amax 0.001 (objMax.z - objMin.z)
    local objFootprint = amax objWidth objDepth

    local bbCenter = [objMin.x + (objWidth * 0.5), objMin.y + (objDepth * 0.5), objMin.z + (objHeight * 0.5)]
    local topCenter = [bbCenter.x, bbCenter.y, objMax.z]
    local pivotPoint = targetObj.pos

    -- Unit-safe constants
    local minRadius = units.decodeValue "15cm"
    local maxRadius = units.decodeValue "150cm"
    local minOffset = units.decodeValue "30cm"

    -- 200 cm sofa -> about 25 cm radius
    local discRadius = amin maxRadius (amax minRadius (objFootprint * 0.125))
    local offsetZ = amax minOffset (objHeight * 0.35)

    local lightPos = [topCenter.x, topCenter.y, topCenter.z + offsetZ]

    local newLight = undefined
    try (newLight = vrayLight()) catch()

    if newLight == undefined then
    (
        messageBox "Could not create a V-Ray light in this session." title:"Accent Light"
        return undefined
    )

    newLight.name = uniquename "Accent_Light"
    newLight.pos = lightPos

    try (newLight.type = 4) catch()
    try (newLight.color = color 255 255 255) catch()
    try (newLight.on = true) catch()
    try (newLight.multiplier = 30.0) catch()
    try (newLight.size0 = discRadius) catch()
    try (newLight.sizeLength = discRadius) catch()
    try (newLight.sizeWidth = discRadius) catch()
    try (newLight.castShadows = true) catch()
    try (newLight.doubleSided = false) catch()
    try (newLight.invisible = false) catch()
    try (newLight.affect_diffuse = true) catch()
    try (newLight.affect_specular = true) catch()
    try (newLight.affect_reflections = true) catch()
    try (newLight.affect_atmospherics = true) catch()
    try (newLight.noDecay = false) catch()
    try (newLight.targeted = true) catch()
    try (newLight.directional = 0.5) catch()

    try
    (
        if newLight.target != undefined do
            newLight.target.pos = pivotPoint
    )
    catch()

    select newLight
    newLight
)

Horoma_CreateAccentLight()