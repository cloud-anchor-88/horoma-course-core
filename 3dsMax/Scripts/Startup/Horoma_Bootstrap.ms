global HoromaRoot
global horomaPath
global horomaRunScript

fn HoromaBootstrapLoad =
(
    local iniFile = (getDir #userScripts) + "\\Horoma\\HoromaSettings.ini"

    if doesFileExist iniFile then
    (
        local savedRoot = getIniSetting iniFile "Paths" "Root"
        if savedRoot != "" then
        (
            HoromaRoot = savedRoot

            fn horomaPath relFile =
            (
                HoromaRoot + relFile
            )

            fn horomaRunScript relFile =
            (
                local fullPath = horomaPath relFile
                if doesFileExist fullPath then
                (
                    fileIn fullPath
                    true
                )
                else
                (
                    false
                )
            )
        )
    )
)

HoromaBootstrapLoad()