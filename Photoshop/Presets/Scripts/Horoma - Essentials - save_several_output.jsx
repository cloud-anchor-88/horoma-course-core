// Horoma Essentials For Archviz Artists

// Copyright (c) 2019 Horoma Studio

// All digital products of this "Essentials for Archviz Artists" are the property of Horoma Studio and are protected by intellectual property laws. 
// Any digital product or files that accompany it such as videos, scripts, actions of this "Essentials for Arcvhzi Artists" cannot be resold, assigned, published or otherwise redistributed. 
// Any product can be used for private or commercial use only by the customers who bought it. The buyers may modify scripts or actions in any way in order to conform them to their needs. 
// However, any such modifications are still derivatives of the original and cannot be sold or distributed as your own. 


// For more products, tutorials, trainings, etc. 
// Follow us on 
// Facebook : https://www.facebook.com/HoromaStudio/
// Instagram : https://www.instagram.com/horoma.studio/

// or visit our website www.horoma.net

var debug = false;
var scriptPath = File($.fileName).path;
if (File(scriptPath + "/debug.txt").exists) debug = true;


String.prototype.partname = function() {
    var dotPosition = this.lastIndexOf(".");
    if (dotPosition != -1)
        return this.substring(0, dotPosition);
    else return this;
}

var myJpgSaveOptions = new JPEGSaveOptions();
myJpgSaveOptions.quality = 10;
myJpgSaveOptions.embedColorProfile = false;
myJpgSaveOptions.formatOptions = FormatOptions.OPTIMIZEDBASELINE;

var myPngSaveOptions = new PNGSaveOptions();
myPngSaveOptions.compression = 0;

var myTifSaveOptions=new TiffSaveOptions();
myTifSaveOptions.imageCompression=TIFFEncoding.TIFFLZW;
myTifSaveOptions.byteOrder=ByteOrder.IBM;
myTifSaveOptions.layers = false;
myTifSaveOptions.interleaveChannels = true;
myTifSaveOptions.embedColorProfile = true;


app.displayDialogs = DialogModes.NO;
myOldPrefs = app.preferences.rulerUnits;
app.preferences.rulerUnits = Units.PIXELS;

try {
    main();
} catch (e) {
    alert(e)
}

app.preferences.rulerUnits = myOldPrefs;


function main() {
    
    if(!app.documents.length) return;
    
var docRef = app.activeDocument;
var basename = prompt("Please enter base name",docRef.name.partname());
if(!basename) return;
var targetFolder = Folder.selectDialog("Please select save location");
if(!targetFolder) return;

app.refresh();
var savedState = docRef.activeHistoryState;
docRef.saveAs(File(targetFolder+"/"+basename+" - high resolution.tiff"),myTifSaveOptions,true);
docRef.saveAs(File(targetFolder+"/"+basename+" - high resolution.png"),myPngSaveOptions,true);
docRef.saveAs(File(targetFolder+"/"+basename+" - high resolution compressed.jpg"),myJpgSaveOptions,true);
var ratio = 1920/Math.max(docRef.width.value,docRef.height.value);

docRef.resizeImage(docRef.width.value*ratio,docRef.height.value*ratio);
docRef.saveAs(File(targetFolder+"/"+basename+" - low resolution.jpg"),myJpgSaveOptions,true);

docRef.activeHistoryState = savedState;
};

function log(obj) {
    if (debug)
        try {
            $.writeln("------");
            $.writeln(obj);
            $.writeln(obj.toSource());
            $.writeln("------");
        } catch (e) {}
}