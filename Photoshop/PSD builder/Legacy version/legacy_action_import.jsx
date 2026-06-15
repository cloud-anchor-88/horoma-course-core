function fail(message) {
    alert(message);
    throw new Error(message);
}

function trimString(s) {
    return s.replace(/^\s+|\s+$/g, "");
}

function readLines(fileObj) {
    if (!fileObj.exists) {
        fail("Required file not found:\n" + fileObj.fsName);
    }

    var lines = [];
    fileObj.encoding = "UTF8";
    fileObj.open("r");
    while (!fileObj.eof) {
        lines.push(fileObj.readln());
    }
    fileObj.close();
    return lines;
}

function parseJobFile(jobFile) {
    var lines = readLines(jobFile);
    var job = {
        input_folder: "",
        output_psd: "",
        action_set: "",
        action_name: "",
        images: []
    };

    var inImages = false;
    for (var i = 0; i < lines.length; i++) {
        var line = trimString(lines[i]);
        if (!line) {
            continue;
        }

        if (line === "__IMAGES__") {
            inImages = true;
            continue;
        }

        if (inImages) {
            job.images.push(line);
            continue;
        }

        var eqIndex = line.indexOf("=");
        if (eqIndex < 0) {
            continue;
        }

        var key = line.substring(0, eqIndex);
        var value = line.substring(eqIndex + 1);

        if (key === "INPUT_FOLDER") job.input_folder = value;
        else if (key === "OUTPUT_PSD") job.output_psd = value;
        else if (key === "ACTION_SET") job.action_set = value;
        else if (key === "ACTION_NAME") job.action_name = value;
    }

    if (!job.output_psd) fail("Missing OUTPUT_PSD in legacy_action_job.txt");
    if (!job.action_set) fail("Missing ACTION_SET in legacy_action_job.txt");
    if (!job.action_name) fail("Missing ACTION_NAME in legacy_action_job.txt");
    if (!job.images || job.images.length < 1) fail("No images listed in legacy_action_job.txt");

    return job;
}

function openStack(filelist) {
    if (!filelist || filelist.length < 1) {
        fail("No files were provided to Photoshop.");
    }

    var baseFile = File(filelist[0]);
    var baseDoc = app.open(baseFile);
    baseDoc.activeLayer.name = baseFile.name.replace(/\.[^\.]+$/, '');

    for (var i = 1; i < filelist.length; i++) {
        var sourceFile = File(filelist[i]);
        var sourceDoc = app.open(sourceFile);
        sourceDoc.activeLayer.duplicate(baseDoc, ElementPlacement.PLACEATBEGINNING);
        sourceDoc.close(SaveOptions.DONOTSAVECHANGES);
        app.activeDocument = baseDoc;
        baseDoc.activeLayer.name = sourceFile.name.replace(/\.[^\.]+$/, '');
    }

    return baseDoc;
}

(function () {
    var scriptFolder = File($.fileName).parent;
    var jobFile = File(scriptFolder + "/legacy_action_job.txt");
    var doneFile = File(scriptFolder + "/legacy_action_done.txt");
    var errorFile = File(scriptFolder + "/legacy_action_error.txt");

    if (doneFile.exists) {
        try { doneFile.remove(); } catch (e1) {}
    }
    if (errorFile.exists) {
        try { errorFile.remove(); } catch (e2) {}
    }

    try {
        var job = parseJobFile(jobFile);
        openStack(job.images);

        app.doAction(job.action_name, job.action_set);

        var saveFile = new File(job.output_psd);
        var options = new PhotoshopSaveOptions();
        options.embedColorProfile = true;
        options.alphaChannels = true;
        activeDocument.saveAs(saveFile, options, true, Extension.LOWERCASE);
        activeDocument.close(SaveOptions.DONOTSAVECHANGES);

        doneFile.open("w");
        doneFile.write("done");
        doneFile.close();
    } catch (err) {
        errorFile.open("w");
        errorFile.write(String(err));
        errorFile.close();
        throw err;
    }
})();
