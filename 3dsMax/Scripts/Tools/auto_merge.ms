(
    clearListener()

    fn horomaSafeAttach targetObj sourceObj =
    (
        try
        (
            polyOp.attach targetObj sourceObj
            true
        )
        catch
        (
            format "Failed to attach % to %\n" sourceObj.name targetObj.name
            false
        )
    )

    fn horomaFindMaterialGroupIndex materialGroups mat =
    (
        for i = 1 to materialGroups.count do
        (
            if materialGroups[i][1] == mat do return i
        )
        0
    )

    fn horomaBuildDateTimeLayerName prefix:"Merged" =
    (
        local lt = getLocalTime()
        local yyyy = formattedPrint lt[1] format:"04d"
        local mm   = formattedPrint lt[2] format:"02d"
        local dd   = formattedPrint lt[4] format:"02d"
        local hh   = formattedPrint lt[5] format:"02d"
        local mi   = formattedPrint lt[6] format:"02d"
        local ss   = formattedPrint lt[7] format:"02d"

        prefix + "_" + yyyy + "-" + mm + "-" + dd + "_" + hh + "-" + mi + "-" + ss
    )

    fn horomaAutoMergeByMaterial batchSize:100 =
    (
        local startTime = timeStamp()
        local currentSelectionSet = selection as array

        if currentSelectionSet.count == 0 then
        (
            messageBox "Please select at least one object."
            return false
        )

        -- Find the first editable or convertible geometry object in selection
        local firstEditableObject = undefined
        for obj in currentSelectionSet do
        (
            if isValidNode obj and superclassof obj == GeometryClass do
            (
                if (canConvertTo obj Editable_Poly) or (classOf obj == Editable_poly) or (classOf obj == Editable_mesh) then
                (
                    firstEditableObject = obj
                    exit
                )
            )
        )

        if firstEditableObject == undefined then
        (
            messageBox "Please select at least one geometry object that can be converted to Editable Poly."
            return false
        )

        local sourceLayer = firstEditableObject.layer

        -- Collect valid geometry objects ONLY from the same layer as the first valid selected object
        -- Extra failsafe: skip hidden, frozen, and non-renderable objects
        local editableObjects = #()
        for obj in objects do
        (
            if isValidNode obj and obj.layer == sourceLayer and superclassof obj == GeometryClass then
            (
                if (not obj.isHidden) and (not obj.isFrozen) and obj.renderable then
                (
                    if (canConvertTo obj Editable_Poly) or (classOf obj == Editable_poly) or (classOf obj == Editable_mesh) then
                    (
                        append editableObjects obj
                    )
                )
            )
        )

        if editableObjects.count == 0 then
        (
            messageBox "No valid visible, unfrozen, renderable geometry objects found in the selected layer."
            return false
        )

        -- Group by material
        local materialGroups = #()
        for obj in editableObjects do
        (
            if obj.material != undefined then
            (
                local matIndex = horomaFindMaterialGroupIndex materialGroups obj.material
                if matIndex == 0 then
                (
                    append materialGroups #(obj.material, #(obj))
                )
                else
                (
                    append materialGroups[matIndex][2] obj
                )
            )
        )

        if materialGroups.count == 0 then
        (
            messageBox "No objects with materials were found in the selected layer."
            return false
        )

        local combinedObjects = #()
        local resultLayer = undefined
        local resultLayerName = horomaBuildDateTimeLayerName prefix:"Merged"

        try
        (
            with undo on
            (
                suspendEditing()

                for matGroup in materialGroups do
                (
                    local objs = matGroup[2]

                    if objs.count > 0 then
                    (
                        local batchResults = #()

                        for startIdx = 1 to objs.count by batchSize do
                        (
                            local endIdx = amin #(startIdx + batchSize - 1, objs.count)

                            local firstBatchObject = objs[startIdx]

                            if classOf firstBatchObject != Editable_poly do
                            (
                                convertTo firstBatchObject Editable_poly
                            )

                            for i = startIdx + 1 to endIdx do
                            (
                                if isValidNode objs[i] do
                                (
                                    horomaSafeAttach firstBatchObject objs[i]
                                )
                            )

                            append batchResults firstBatchObject
                        )

                        if batchResults.count > 0 then
                        (
                            local finalObject = batchResults[1]

                            if classOf finalObject != Editable_poly do
                            (
                                convertTo finalObject Editable_poly
                            )

                            for i = 2 to batchResults.count do
                            (
                                if isValidNode batchResults[i] do
                                (
                                    horomaSafeAttach finalObject batchResults[i]
                                )
                            )

                            append combinedObjects finalObject
                        )
                    )
                )

                resumeEditing()
            )

            if combinedObjects.count > 0 then
            (
                resultLayer = LayerManager.newLayerFromName resultLayerName

                with animate off
                with redraw off
                (
                    for obj in combinedObjects do
                    (
                        if isValidNode obj do
                        (
                            setTransformLockFlags obj #all
                            if resultLayer != undefined do resultLayer.addNode obj
                        )
                    )
                )
            )

            clearSelection()

            if combinedObjects.count > 0 then
            (
                select combinedObjects

                local endTime = timeStamp()
                local totalTime = (endTime - startTime) / 1000.0

                format "Horoma Auto Merge complete.\n"
                format "Source layer: %\n" sourceLayer.name
                format "Processed objects: %\n" editableObjects.count
                format "Result groups: %\n" combinedObjects.count
                format "Result layer: %\n" resultLayerName
                format "Time: % seconds\n" totalTime

                true
            )
            else
            (
                messageBox "No objects were combined."
                false
            )
        )
        catch
        (
            try(resumeEditing())catch()
            messageBox ("An error occurred: " + getCurrentException())
            false
        )
    )

    horomaAutoMergeByMaterial batchSize:100
)