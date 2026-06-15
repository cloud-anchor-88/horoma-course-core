fn quoteArg s =
(
    "\"" + s + "\""
)

fn logMsg msg =
(
    format "[PSD Legacy Bridge] %\n" msg
)

fn isValidOutputPath p =
(
    p != undefined and p != ""
)

fn tryGetProperty obj propName =
(
    try
    (
        if obj != undefined and isProperty obj propName then
            getProperty obj propName
        else
            undefined
    )
    catch
    (
        undefined
    )
)

fn tryRendererOutputPair renderer onProp fileProp =
(
    local isOn = tryGetProperty renderer onProp
    local outFile = tryGetProperty renderer fileProp

    if isOn == true and isValidOutputPath outFile then
        outFile
    else
        undefined
)

fn getRenderOutputPath =
(
    local r = renderers.current
    local p = undefined

    p = tryGetProperty r #output_splitfilename
    if isValidOutputPath p then
    (
        logMsg ("Using split output path (channels): " + p)
        return p
    )

    p = tryRendererOutputPair r #output_saveFile #output_filename
    if isValidOutputPath p then
    (
        logMsg ("Using renderer output_filename path: " + p)
        return p
    )

    p = tryRendererOutputPair r #saveOutput #outputFilename
    if isValidOutputPath p then
    (
        logMsg ("Using Corona outputFilename path: " + p)
        return p
    )

    p = rendOutputFilename
    if isValidOutputPath p then
    (
        logMsg ("Using Common output path: " + p)
        return p
    )

    logMsg "No render output path found from split output, renderer output, or Common output."
    undefined
)

fn runPSDLegacyActionBridge =
(
    local thisScript = getSourceFileName()
    local toolFolder = undefined
    local pythonScript = undefined
    local renderPath = undefined
    local pythonExe = @"C:\Users\Horoma\AppData\Local\Programs\Python\Python310\python.exe"
    local args = undefined

    if thisScript == undefined or thisScript == "" then
    (
        logMsg "Could not resolve the current .ms file location."
        return false
    )

    toolFolder = pathConfig.removePathLeaf thisScript
    pythonScript = toolFolder + "\\legacy_action_launcher.py"
    renderPath = getRenderOutputPath()

    if renderPath == undefined or renderPath == "" then
    (
        return false
    )

    if not doesFileExist pythonScript then
    (
        logMsg ("Python launcher not found: " + pythonScript)
        return false
    )

    if not doesFileExist pythonExe then
    (
        logMsg ("Python executable not found: " + pythonExe)
        return false
    )

    args = quoteArg pythonScript + " " + quoteArg renderPath

    logMsg ("Launching python: " + pythonExe)
    logMsg ("Python script: " + pythonScript)
    logMsg ("Render output: " + renderPath)
    logMsg ("Working folder: " + toolFolder)

    ShellLaunch pythonExe args
    true
)

runPSDLegacyActionBridge()
