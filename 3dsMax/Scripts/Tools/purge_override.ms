(
    fn horomaPurgeOverrideExcludeList =
    (
        if (classOf renderers.current != VRay) do
        (
            messageBox "V-Ray is not the current renderer." title:"Purge Override"
            return false
        )

        local vr = renderers.current
        vr.excludeListOverrideMtl = #()

        format "Horoma Override: exclude list purged.\n"
        format "Override ON: %\n" vr.options_overrideMtl_on
        true
    )

    horomaPurgeOverrideExcludeList()
)
