-- Horoma Installer v10
-- Keeps v5 root detection, saves the root path persistently,
-- and writes a top-level-safe startup bootstrap.

global HoromaRoot
global horomaPath
global horomaRunScript
global horomaRegisterMacro

global HoromaInstaller_Valid = false

fn horomaNormalizePath p =
(
    if p == undefined then
        undefined
    else
    (
        local s = trimRight p "\\/"
        s + "\\"
    )
)

fn horomaGetSettingsFile =
(
    local cfgDir = (getDir #userScripts) + "\\Horoma"
    makeDir cfgDir
    cfgDir + "\\HoromaSettings.ini"
)

fn horomaSaveRoot rootPath =
(
    if rootPath == undefined then return false
    local normalizedRoot = horomaNormalizePath rootPath
    if normalizedRoot == undefined then return false
    setIniSetting (horomaGetSettingsFile()) "Paths" "Root" normalizedRoot
    true
)

fn horomaGetStartupDir =
(
    local d = undefined
    try(d = getDir #startupScripts)catch()
    if d == undefined do try(d = (getDir #userScripts) + "\\startup")catch()
    if d != undefined do makeDir d
    d
)

fn horomaInstallBootstrap =
(
    local startupDir = horomaGetStartupDir()
    if startupDir == undefined then return undefined

    local dst = startupDir + "\\Horoma_Bootstrap.ms"
    local f = createFile dst
    format "%\n" "global HoromaRoot" to:f
    format "%\n" "global horomaPath" to:f
    format "%\n" "global horomaRunScript" to:f
    format "%\n" "" to:f
    format "%\n" "fn HoromaBootstrapLoad =" to:f
    format "%\n" "(" to:f
    format "%\n" "    local iniFile = (getDir #userScripts) + \"\\Horoma\\HoromaSettings.ini\"" to:f
    format "%\n" "    if doesFileExist iniFile then" to:f
    format "%\n" "    (" to:f
    format "%\n" "        local savedRoot = getIniSetting iniFile \"Paths\" \"Root\"" to:f
    format "%\n" "        if savedRoot != \"\" then" to:f
    format "%\n" "        (" to:f
    format "%\n" "            HoromaRoot = savedRoot" to:f
    format "%\n" "            fn horomaPath relFile = (HoromaRoot + relFile)" to:f
    format "%\n" "            fn horomaRunScript relFile =" to:f
    format "%\n" "            (" to:f
    format "%\n" "                local fullPath = horomaPath relFile" to:f
    format "%\n" "                if doesFileExist fullPath then (fileIn fullPath; true) else false" to:f
    format "%\n" "            )" to:f
    format "%\n" "        )" to:f
    format "%\n" "    )" to:f
    format "%\n" ")" to:f
    format "%\n" "" to:f
    format "%\n" "HoromaBootstrapLoad()" to:f
    close f
    dst
)

fn horomaGetInstallScriptPath =
(
    local scriptPath = undefined
    try(scriptPath = thisScript)catch()
    if scriptPath == undefined do try(scriptPath = getSourceFileName())catch()
    scriptPath
)

fn horomaDetectRoot =
(
    local installScriptPath = horomaGetInstallScriptPath()
    if installScriptPath == undefined then
        undefined
    else
    (
        local installerFolder = getFilenamePath installScriptPath
        local rootFolder = getFilenamePath (trimRight installerFolder "\\/")
        horomaNormalizePath rootFolder
    )
)

fn horomaPath relFile =
(
    if HoromaRoot == undefined then
    (
        messageBox "HoromaRoot is not defined. Please run Horoma_Install_v10.ms again." title:"Horoma Installer"
        undefined
    )
    else
        HoromaRoot + relFile
)

fn horomaRunScript relFile =
(
    local fullPath = horomaPath relFile
    if fullPath == undefined then
        false
    else if doesFileExist fullPath then
    (
        fileIn fullPath
        true
    )
    else
    (
        messageBox ("Could not find script:\n\n" + fullPath) title:"Horoma"
        false
    )
)

fn horomaCopyFileSafe src dst =
(
    if doesFileExist src then
    (
        makeDir (getFilenamePath dst)
        copyFile src dst
        true
    )
    else false
)

fn horomaInstallIconSet baseName =
(
    local srcDir = horomaPath "Icons\\"
    local dstDir = horomaNormalizePath (getDir #userIcons)
    if srcDir == undefined or dstDir == undefined then return false

    local files = #(baseName + "_16i.bmp", baseName + "_24i.bmp")
    local installedCount = 0
    for fName in files do
    (
        local src = srcDir + fName
        local dst = dstDir + fName
        if horomaCopyFileSafe src dst do installedCount += 1
    )
    installedCount == files.count
)

fn horomaInstallAllIcons =
(
    local iconBases = #("step1_model_setup", "step2_model_detailing", "step3_light_exploration", "step4_scene_cleanup", "axis_on", "axis_off")
    local missing = #()
    for b in iconBases do if not horomaInstallIconSet b do append missing b
    missing
)

fn horomaWriteMacro macroName category toolTipText buttonTextText relFile iconBase =
(
    local macroDir = getDir #userMacros
    local macroFile = macroDir + "\\Horoma_" + macroName + ".mcr"

    local macroText =
        "macroScript " + macroName + "\n" +
        "category:\"" + category + "\"\n" +
        "toolTip:\"" + toolTipText + "\"\n" +
        "buttonText:\"" + buttonTextText + "\"\n" +
        "icon:#(\"" + iconBase + "\",1)\n" +
        "(\n" +
        " global HoromaRoot\n" +
        " global horomaPath\n" +
        " global horomaRunScript\n" +
        " if horomaRunScript == undefined then\n" +
        " (\n" +
        "     messageBox \"Horoma is not initialized. Please restart 3ds Max once, or run Horoma_Install_v10.ms again.\" title:\"Horoma\"\n" +
        " )\n" +
        " else\n" +
        " (\n" +
        "     horomaRunScript @\"" + relFile + "\"\n" +
        " )\n" +
        ")\n"

    local outFile = createFile macroFile
    format "%" macroText to:outFile
    close outFile
    fileIn macroFile
    macroFile
)

fn horomaRegisterMacro macroName relFile toolTipText buttonTextText iconBase =
(
    horomaWriteMacro macroName "Horoma" toolTipText buttonTextText relFile iconBase
)

HoromaRoot = horomaDetectRoot()
if HoromaRoot == undefined then
(
    messageBox "Horoma installer could not detect its own file path. Please run this installer by dragging the .ms file from disk into the viewport, not from pasted Listener code." title:"Horoma Installer"
)
else
(
    HoromaInstaller_Valid = true
    horomaSaveRoot HoromaRoot
    local bootstrapFile = horomaInstallBootstrap()
    local missingIcons = horomaInstallAllIcons()

    horomaRegisterMacro "Horoma_Step1_ModelSetup" "Scripts\\Panels\\step1_model_setup.ms" "Horoma - Step 1 Model Setup" "Step 1" "step1_model_setup"
    horomaRegisterMacro "Horoma_Step2_ModelDetailing" "Scripts\\Panels\\step2_model_detailing.ms" "Horoma - Step 2 Model Detailing" "Step 2" "step2_model_detailing"
    horomaRegisterMacro "Horoma_Step3_LightExploration" "Scripts\\Panels\\step3_light_exploration.ms" "Horoma - Step 3 Light Exploration" "Step 3" "step3_light_exploration"
    horomaRegisterMacro "Horoma_Step4_SceneCleanup" "Scripts\\Panels\\step4_scene_cleanup.ms" "Horoma - Step 4 Scene Cleanup" "Step 4" "step4_scene_cleanup"
    horomaRegisterMacro "Horoma_AxisLockOn" "Scripts\\Tools\\axis_lock.ms" "Horoma - Axis Lock ON" "Axis ON" "axis_on"
    horomaRegisterMacro "Horoma_AxisLockOff" "Scripts\\Tools\\axis_unlock.ms" "Horoma - Axis Lock OFF" "Axis OFF" "axis_off"

    local msg = "Horoma installed successfully.\n\nDetected root:\n" + HoromaRoot + "\n\nSaved settings file:\n" + horomaGetSettingsFile() + "\n\n"
    if bootstrapFile != undefined then msg += ("Startup bootstrap installed to:\n" + bootstrapFile + "\n\n")
    if missingIcons.count > 0 then
    (
        msg += "Warning: some icon sets were not fully found in Icons\\ :\n"
        for i = 1 to missingIcons.count do msg += ("- " + missingIcons[i] + "\n")
        msg += "\n"
    )
    msg += "If icons do not appear immediately, restart 3ds Max after installation."
    messageBox msg title:"Horoma Installer"
)
