-- Dome Light Creation Script - Version 7 
-- This version creates dome lights named like "DOME_SUN_001".

undo "Create Dome Lights for Suns" on
(
    theSuns = for obj in objects where classof obj == VRaySun collect obj

    if theSuns.count == 0 then
    (
        messageBox "No VRaySun objects found in the scene."
    )
    else
    (
        for currentSun in theSuns do
        (
            local newSky = VRaySky()
            newSky.manual_sun_node = true
            newSky.sun_node = currentSun

            local newDome = VRayLight()
            newDome.type = 1
            newDome.dome_spherical = true

            -- Naming convention:
            -- SUN_001 -> DOME_SUN_001
            newDome.name = "DOME_" + currentSun.name

            newDome.map = newSky
            format "Created '%' with a VRaySky linked to '%'\n" newDome.name currentSun.name
        )

        messageBox ("Script finished. Created " + theSuns.count as string + " dome light(s) with uppercase DOME naming.")
    )
)