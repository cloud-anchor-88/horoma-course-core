(
    fn horomaAddSelectionToOverrideExcludeList =
    (
        -- Ensure V-Ray is the current renderer
        if (classOf renderers.current != VRay) do
        (
            renderers.current = renderers.production.VRay()
        )

        local vr = renderers.current
        local currentSelection = selection as array

        if currentSelection.count == 0 then
        (
            format "Horoma Override: no objects selected, nothing to add.\n"
            return false
        )

        local currentExcludeList = vr.excludeListOverrideMtl

        for obj in currentSelection do
        (
            appendIfUnique currentExcludeList obj
        )

        vr.excludeListOverrideMtl = currentExcludeList

        format "Horoma Override: added % object(s) to exclude list.\n" currentSelection.count
        format "Total objects in exclude list: %\n" currentExcludeList.count

        true
    )

    horomaAddSelectionToOverrideExcludeList()
)