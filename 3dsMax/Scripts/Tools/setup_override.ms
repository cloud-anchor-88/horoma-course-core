(
    fn horomaSetupOverrideMaterial =
    (
        -- Ensure V-Ray is the current renderer
        if (classOf renderers.current != VRay) do
        (
            renderers.current = renderers.production.VRay()
        )

        local vr = renderers.current
        local overrideMtl = undefined

        -- Reuse existing override material if possible
        for m in scenematerials where (classOf m == VRayMtl and m.name == "OVERRIDE_Material") do
        (
            overrideMtl = m
            exit
        )

        -- Create it if it does not exist
        if overrideMtl == undefined do
        (
            overrideMtl = VRayMtl()
            overrideMtl.name = "OVERRIDE_Material"
        )

        -- Override material look
        overrideMtl.diffuse = color 185 185 185
        overrideMtl.reflection = color 255 255 255
        overrideMtl.reflection_glossiness = 0.4

        -- Enable global override and assign material
        vr.options_overrideMtl_on = true
        vr.options_overrideMtl_mtl = overrideMtl

        -- Preserve useful original material properties
        vr.options_overrideMtl_settings_preserveBump = true
        vr.options_overrideMtl_settings_preserveReflection = true
        vr.options_overrideMtl_settings_preserveOpacity = true
        vr.options_overrideMtl_settings_preserveSelfIllum = true
        vr.options_overrideMtl_settings_preserveDisplacement = true

        -- Start clean: no exclusions yet
        vr.excludeListOverrideMtl = #()

        format "Horoma Override Setup complete.\\n"
        format "Override Material: %\\n" overrideMtl.name
        format "Override ON: %\\n" vr.options_overrideMtl_on
        format "Preserve Bump: ON\\n"
        format "Preserve Reflection: ON\\n"
        format "Preserve Opacity: ON\\n"
        format "Preserve Self-Illumination: ON\\n"
        format "Preserve Displacement: ON\\n"
        format "Excluded objects cleared.\\n"
    )

    horomaSetupOverrideMaterial()
)