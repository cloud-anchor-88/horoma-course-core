-- Create Sun Blocker
-- Creates a 5m x 5m x 5cm blocker with a pure black material.
-- The object is hidden from camera/render visibility but keeps casting shadows.

fn Horoma_CreateSunBlocker =
(
    local blocker = box length:500.0 width:500.0 height:5.0 lengthsegs:1 widthsegs:1 heightsegs:1
    blocker.name = uniquename "Sun_Blocker"

    local objPos = [0,0,250]
    if selection.count > 0 and isValidNode selection[1] then
    (
        local targetObj = selection[1]
        local bb = undefined
        try (bb = nodeGetBoundingBox targetObj (matrix3 1)) catch()
        if bb != undefined and bb.count >= 2 then
        (
            local objMin = bb[1]
            local objMax = bb[2]
            objPos = [(objMin.x + objMax.x) * 0.5, (objMin.y + objMax.y) * 0.5, objMax.z + 250.0]
        )
        else
        (
            objPos = targetObj.pos + [0,0,250]
        )
    )
    blocker.pos = objPos

    local mat = standardMaterial()
    mat.name = uniquename "Sun_Blocker_Mat"
    mat.diffuse = color 0 0 0
    mat.ambient = color 0 0 0
    mat.specular = color 0 0 0
    mat.selfIllumAmount = 0
    mat.glossiness = 10
    mat.specularLevel = 0
    blocker.material = mat

    try (blocker.castShadows = true) catch()
    try (blocker.primaryVisibility = false) catch()
    try (blocker.secondaryVisibility = true) catch()
    try (blocker.receiveShadows = true) catch()

    try (setUserProp blocker "vrayObjectProperties_generate_gi" "true") catch()
    try (setUserProp blocker "vrayObjectProperties_receive_gi" "true") catch()
    try (setUserProp blocker "vrayObjectProperties_visible_to_camera" "false") catch()
    try (setUserProp blocker "vrayObjectProperties_visible_to_reflections_refractions" "false") catch()

    select blocker
    blocker
)

Horoma_CreateSunBlocker()
