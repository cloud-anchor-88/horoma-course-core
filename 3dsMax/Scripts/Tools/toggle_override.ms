(
    fn horomaToggleOverrideMaterial =
    (
        -- Ensure V-Ray is the current renderer
        if (classOf renderers.current != VRay) do
        (
            renderers.current = renderers.production.VRay()
        )

        local vr = renderers.current

        vr.options_overrideMtl_on = not vr.options_overrideMtl_on

        if vr.options_overrideMtl_on then
            format "Horoma Override: ON\n"
        else
            format "Horoma Override: OFF\n"
    )

    horomaToggleOverrideMaterial()
)