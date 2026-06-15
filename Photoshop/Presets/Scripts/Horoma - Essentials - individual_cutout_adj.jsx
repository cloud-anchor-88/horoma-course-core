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

var debug=false;
var scriptPath = File($.fileName).path;
if(File(scriptPath+"/debug.txt").exists) debug=true;


var dialogMode = DialogModes.NO;

var Layer = function(){}
var LayerSet = function(){}
var ArtLayer = function(){}
var Document = function(){}  

ArtLayer.prototype.layerWidth=function()
{
return (this.bounds[2].value-this.bounds[0].value);
}

ArtLayer.prototype.layerHeight=function()
{
return (this.bounds[3].value-this.bounds[1].value);
}


Document.prototype.findLayerSetByName = function(layerName)
{

    for(var i=this.layerSets.length-1;i>=0;i--)
	{
           
            if (this.layerSets[i].name.toLowerCase().replace(/ /g,'')==layerName.toLowerCase().replace(/ /g,'')) 
				return this.layerSets[i];
			
			

	}

    for(var i=this.layerSets.length-1;i>=0;i--)
	{
           
            var result = this.layerSets[i].findLayerSetByName(layerName);
			if(result) return result;

	}
   	
}

LayerSet.prototype.findLayerSetByName = function(layerName)
{

    for(var i=this.layerSets.length-1;i>=0;i--)
	{
           
            if (this.layerSets[i].name.toLowerCase().replace(/ /g,'')==layerName.toLowerCase().replace(/ /g,'')) 
				return this.layerSets[i];
			
			

	}

    for(var i=this.layerSets.length-1;i>=0;i--)
	{
           
            var result = this.layerSets[i].findLayerSetByName(layerName);
			if(result) return result;

	}
   	
}

Document.prototype.createLayerSet = function(layerName,color)
{       
    var result = this.layerSets.add();
    result.name = layerName;
    
    if(color)
    {
        var idsetd = charIDToTypeID( "setd" );
    var desc465 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref153 = new ActionReference();
        var idLyr = charIDToTypeID( "Lyr " );
        var idOrdn = charIDToTypeID( "Ordn" );
        var idTrgt = charIDToTypeID( "Trgt" );
        ref153.putEnumerated( idLyr, idOrdn, idTrgt );
    desc465.putReference( idnull, ref153 );
    var idT = charIDToTypeID( "T   " );
        var desc466 = new ActionDescriptor();
        var idClr = charIDToTypeID( "Clr " );
        var idClr = charIDToTypeID( "Clr " );
        var idBl = charIDToTypeID( color );
        desc466.putEnumerated( idClr, idClr, idBl );
    var idLyr = charIDToTypeID( "Lyr " );
    desc465.putObject( idT, idLyr, desc466 );
executeAction( idsetd, desc465, DialogModes.NO );
}

    return result;
}

LayerSet.prototype.createLayerSet = function(layerName,color)
{       
    var result = this.layerSets.add();
    result.name = layerName;
    if(color)
    {
        var idsetd = charIDToTypeID( "setd" );
    var desc465 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref153 = new ActionReference();
        var idLyr = charIDToTypeID( "Lyr " );
        var idOrdn = charIDToTypeID( "Ordn" );
        var idTrgt = charIDToTypeID( "Trgt" );
        ref153.putEnumerated( idLyr, idOrdn, idTrgt );
    desc465.putReference( idnull, ref153 );
    var idT = charIDToTypeID( "T   " );
        var desc466 = new ActionDescriptor();
        var idClr = charIDToTypeID( "Clr " );
        var idClr = charIDToTypeID( "Clr " );
        var idBl = charIDToTypeID( color );
        desc466.putEnumerated( idClr, idClr, idBl );
    var idLyr = charIDToTypeID( "Lyr " );
    desc465.putObject( idT, idLyr, desc466 );
executeAction( idsetd, desc465, DialogModes.NO );
}
    return result;
}

ArtLayer.prototype.activate = function()
{
        app.activeDocument.activeLayer = this;
}


Layer.prototype.activate = function()
{
        app.activeDocument.activeLayer = this;
}

LayerSet.prototype.activate = function()
{
        app.activeDocument.activeLayer = this;
}

Document.prototype.activate = function()
{
        app.activeDocument = this;
}


EditText.prototype.floatValue=function()
{
var result=parseFloat(this.text); 
    if (isNaN(result)) result=0;
    return result;
}      

EditText.prototype.intValue=function()
{
var result=parseInt(this.text); 
    if (isNaN(result)) result=0;
    return result;
}    

EditText.prototype.setValue=function(value)
{
	if(value!=undefined) 
		this.text=value; 
	//else this.text="";
}         

EditText.prototype.getValue=function()
{
	return this.text;
}

StaticText.prototype.setValue=function(value)
{
	if(value!=undefined) 
		this.text=value; 
	//else this.text="";
}         

StaticText.prototype.getValue=function()
{
	return this.text;
}

Checkbox.prototype.setValue=function(value)
{
	if(value!=undefined) this.value=value;
	//else this.value=false;   
}         

Checkbox.prototype.getValue=function()
{
	return this.value;
}



/*
var gSettings = {};
var okButtonID = 1;
var cancelButtonID = 2;

var currentSettingsFile = File(scriptPath + "/horoma_people_shadows.ini");

if (currentSettingsFile.exists)
 try{
    currentSettingsFile.open("r");
    gSettings = eval(currentSettingsFile.read());
    currentSettingsFile.close();
}catch(e){}
*/

cTID = function(s) { return app.charIDToTypeID(s); };
sTID = function(s) { return app.stringIDToTypeID(s); };

app.displayDialogs = DialogModes.NO;
myOldPrefs=app.preferences.rulerUnits;
app.preferences.rulerUnits=Units.PIXELS;

try{
main();
}catch(e){alert(e)}

app.preferences.rulerUnits=myOldPrefs;

function main()
{
    if(!app.documents.length) return;

         var docRef = app.activeDocument;
         var layerRef = docRef.activeLayer;
         /*
             Individual Cutout Adjustment : select a layer and apply a series of adjustment to said layer. Starting point is a simple smart object layer (a tree, or a person for example).
•	See Individual Cutout Adjustment.psd
•	Highglights & Shadows is a 50% grey layer set to overlay
•	If possible 
o	Use the same colors as in the example (orange for color related adjustments, yellow for value related adjustments)
o	Have the name of the layer used in the adjustment layer names (tree01, adjustment tree01, levels tree01, etc.)

*/
         
       
      
   var layerName = layerRef.name;
     var hsvLayer = createHSVLayer();
     createClippingMask();
     tagLayer("Orng");
     hsvLayer.name = "HUE/SAT "+layerName;
     var cbRef = createColorBalance();
     tagLayer("Orng");
    cbRef.name = "COLOR BAL "+layerName;
     var levRef = createLevels();
     tagLayer("Ylw ");
     levRef.name = "Levels "+layerName;
     var crvRef = createCurves();     
    tagLayer("Ylw ");
     
      crvRef.name = "Curves "+layerName;
     
       createFillLayer();
       tagLayer("Ylw ");
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "HIGHLIGHTS & SHADOWS "+layerName;
    docRef.activeLayer.blendMode = BlendMode.OVERLAY;
 deleteMask ();
     
     
}

function tagLayer(layerColor)
{
    
var idsetd = charIDToTypeID( "setd" );
    var desc95 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref39 = new ActionReference();
        var idLyr = charIDToTypeID( "Lyr " );
        var idOrdn = charIDToTypeID( "Ordn" );
        var idTrgt = charIDToTypeID( "Trgt" );
        ref39.putEnumerated( idLyr, idOrdn, idTrgt );
    desc95.putReference( idnull, ref39 );
    var idT = charIDToTypeID( "T   " );
        var desc96 = new ActionDescriptor();
        var idClr = charIDToTypeID( "Clr " );
        var idClr = charIDToTypeID( "Clr " );
        var idGrn = charIDToTypeID( layerColor );
        desc96.putEnumerated( idClr, idClr, idGrn );
    var idLyr = charIDToTypeID( "Lyr " );
    desc95.putObject( idT, idLyr, desc96 );
executeAction( idsetd, desc95, DialogModes.NO );    
}

function createFillLayer(clip,rgbArr)
{
    if(clip==undefined) clip = true;
    if(!rgbArr) rgbArr = [128,128,128];
    
    var idMk = charIDToTypeID( "Mk  " );
    var desc839 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref356 = new ActionReference();
        var idcontentLayer = stringIDToTypeID( "contentLayer" );
        ref356.putClass( idcontentLayer );
    desc839.putReference( idnull, ref356 );
    var idUsng = charIDToTypeID( "Usng" );
        var desc840 = new ActionDescriptor();
        var idGrup = charIDToTypeID( "Grup" );
        desc840.putBoolean( idGrup, clip );
        var idType = charIDToTypeID( "Type" );
            var desc841 = new ActionDescriptor();
            var idClr = charIDToTypeID( "Clr " );
                var desc842 = new ActionDescriptor();
                
                var idRd = charIDToTypeID( "Rd  " );
                desc842.putDouble( idRd, rgbArr[0] );
                var idGrn = charIDToTypeID( "Grn " );
                desc842.putDouble( idGrn, rgbArr[1] );
                var idBl = charIDToTypeID( "Bl  " );
                desc842.putDouble( idBl, rgbArr[2] );
            var idRGBC = charIDToTypeID( "RGBC" );
            desc841.putObject( idClr, idRGBC, desc842 );
        var idsolidColorLayer = stringIDToTypeID( "solidColorLayer" );
        desc840.putObject( idType, idsolidColorLayer, desc841 );
    var idcontentLayer = stringIDToTypeID( "contentLayer" );
    desc839.putObject( idUsng, idcontentLayer, desc840 );
executeAction( idMk, desc839, DialogModes.NO );
return app.activeDocument.activeLayer;
 }
function createClippingMask()
{
    var idGrpL = charIDToTypeID( "GrpL" );
        var desc154 = new ActionDescriptor();
        var idnull = charIDToTypeID( "null" );
            var ref118 = new ActionReference();
            var idLyr = charIDToTypeID( "Lyr " );
            var idOrdn = charIDToTypeID( "Ordn" );
            var idTrgt = charIDToTypeID( "Trgt" );
            ref118.putEnumerated( idLyr, idOrdn, idTrgt );
        desc154.putReference( idnull, ref118 );
    executeAction( idGrpL, desc154, DialogModes.NO );
}

function createBrC(clip)
{
    if(clip==undefined) clip = true;
  var idMk = charIDToTypeID( "Mk  " );
    var desc777 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref329 = new ActionReference();
        var idAdjL = charIDToTypeID( "AdjL" );
        ref329.putClass( idAdjL );
    desc777.putReference( idnull, ref329 );
    var idUsng = charIDToTypeID( "Usng" );
        var desc778 = new ActionDescriptor();
        var idGrup = charIDToTypeID( "Grup" );
        desc778.putBoolean( idGrup, clip );
        var idType = charIDToTypeID( "Type" );
            var desc779 = new ActionDescriptor();
            var iduseLegacy = stringIDToTypeID( "useLegacy" );
            desc779.putBoolean( iduseLegacy, false );
        var idBrgC = charIDToTypeID( "BrgC" );
        desc778.putObject( idType, idBrgC, desc779 );
    var idAdjL = charIDToTypeID( "AdjL" );
    desc777.putObject( idUsng, idAdjL, desc778 );
executeAction( idMk, desc777, DialogModes.NO );
return app.activeDocument.activeLayer;
}

function createLevels(clip)
{
    if(clip==undefined) clip = true;
var idMk = charIDToTypeID( "Mk  " );
    var desc786 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref330 = new ActionReference();
        var idAdjL = charIDToTypeID( "AdjL" );
        ref330.putClass( idAdjL );
    desc786.putReference( idnull, ref330 );
    var idUsng = charIDToTypeID( "Usng" );
        var desc787 = new ActionDescriptor();
        var idGrup = charIDToTypeID( "Grup" );
        desc787.putBoolean( idGrup, clip );
        var idType = charIDToTypeID( "Type" );
            var desc788 = new ActionDescriptor();
            var idpresetKind = stringIDToTypeID( "presetKind" );
            var idpresetKindType = stringIDToTypeID( "presetKindType" );
            var idpresetKindDefault = stringIDToTypeID( "presetKindDefault" );
            desc788.putEnumerated( idpresetKind, idpresetKindType, idpresetKindDefault );
        var idLvls = charIDToTypeID( "Lvls" );
        desc787.putObject( idType, idLvls, desc788 );
    var idAdjL = charIDToTypeID( "AdjL" );
    desc786.putObject( idUsng, idAdjL, desc787 );
executeAction( idMk, desc786, DialogModes.NO );    
return app.activeDocument.activeLayer;
}

function createCurves(clip)
{
    if(clip==undefined) clip = true;
var idMk = charIDToTypeID( "Mk  " );
    var desc795 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref331 = new ActionReference();
        var idAdjL = charIDToTypeID( "AdjL" );
        ref331.putClass( idAdjL );
    desc795.putReference( idnull, ref331 );
    var idUsng = charIDToTypeID( "Usng" );
        var desc796 = new ActionDescriptor();
        var idGrup = charIDToTypeID( "Grup" );
        desc796.putBoolean( idGrup, clip );
        var idType = charIDToTypeID( "Type" );
            var desc797 = new ActionDescriptor();
            var idpresetKind = stringIDToTypeID( "presetKind" );
            var idpresetKindType = stringIDToTypeID( "presetKindType" );
            var idpresetKindDefault = stringIDToTypeID( "presetKindDefault" );
            desc797.putEnumerated( idpresetKind, idpresetKindType, idpresetKindDefault );
        var idCrvs = charIDToTypeID( "Crvs" );
        desc796.putObject( idType, idCrvs, desc797 );
    var idAdjL = charIDToTypeID( "AdjL" );
    desc795.putObject( idUsng, idAdjL, desc796 );
executeAction( idMk, desc795, DialogModes.NO );    
return app.activeDocument.activeLayer;
}
function createChannelMixer()
{
var idMk = charIDToTypeID( "Mk  " );
    var desc947 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref439 = new ActionReference();
        var idAdjL = charIDToTypeID( "AdjL" );
        ref439.putClass( idAdjL );
    desc947.putReference( idnull, ref439 );
    var idUsng = charIDToTypeID( "Usng" );
        var desc948 = new ActionDescriptor();
        var idClr = charIDToTypeID( "Clr " );
        var idClr = charIDToTypeID( "Clr " );
        var idVlt = charIDToTypeID( "Vlt " );
        desc948.putEnumerated( idClr, idClr, idVlt );
        var idType = charIDToTypeID( "Type" );
            var desc949 = new ActionDescriptor();
            var idpresetKind = stringIDToTypeID( "presetKind" );
            var idpresetKindType = stringIDToTypeID( "presetKindType" );
            var idpresetKindDefault = stringIDToTypeID( "presetKindDefault" );
            desc949.putEnumerated( idpresetKind, idpresetKindType, idpresetKindDefault );
            
                var idMnch = charIDToTypeID( "Mnch" );
    desc949.putBoolean( idMnch, true );
    var idGry = charIDToTypeID( "Gry " );
        var desc961 = new ActionDescriptor();
        var idRd = charIDToTypeID( "Rd  " );
        var idPrc = charIDToTypeID( "#Prc" );
        desc961.putUnitDouble( idRd, idPrc, 40.000000 );
        var idGrn = charIDToTypeID( "Grn " );
        var idPrc = charIDToTypeID( "#Prc" );
        desc961.putUnitDouble( idGrn, idPrc, 40.000000 );
        var idBl = charIDToTypeID( "Bl  " );
        var idPrc = charIDToTypeID( "#Prc" );
        desc961.putUnitDouble( idBl, idPrc, 20.000000 );
        
        
            var idChMx = charIDToTypeID( "ChMx" );
            desc949.putObject( idGry, idChMx, desc961 );
        var idChnM = charIDToTypeID( "ChnM" );
        desc948.putObject( idType, idChnM, desc949 );
    var idAdjL = charIDToTypeID( "AdjL" );
    desc947.putObject( idUsng, idAdjL, desc948 );
executeAction( idMk, desc947, DialogModes.NO );    
return app.activeDocument.activeLayer;
}
function createColorBalance(clip)
{
    if(clip==undefined) clip = true;
var idMk = charIDToTypeID( "Mk  " );
    var desc803 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref334 = new ActionReference();
        var idAdjL = charIDToTypeID( "AdjL" );
        ref334.putClass( idAdjL );
    desc803.putReference( idnull, ref334 );
    var idUsng = charIDToTypeID( "Usng" );
        var desc804 = new ActionDescriptor();
        var idGrup = charIDToTypeID( "Grup" );
        desc804.putBoolean( idGrup, clip );
        var idType = charIDToTypeID( "Type" );
            var desc805 = new ActionDescriptor();
            var idShdL = charIDToTypeID( "ShdL" );
                var list134 = new ActionList();
                list134.putInteger( 0 );
                list134.putInteger( 0 );
                list134.putInteger( 0 );
            desc805.putList( idShdL, list134 );
            var idMdtL = charIDToTypeID( "MdtL" );
                var list135 = new ActionList();
                list135.putInteger( 0 );
                list135.putInteger( 0 );
                list135.putInteger( 0 );
            desc805.putList( idMdtL, list135 );
            var idHghL = charIDToTypeID( "HghL" );
                var list136 = new ActionList();
                list136.putInteger( 0 );
                list136.putInteger( 0 );
                list136.putInteger( 0 );
            desc805.putList( idHghL, list136 );
            var idPrsL = charIDToTypeID( "PrsL" );
            desc805.putBoolean( idPrsL, true );
        var idClrB = charIDToTypeID( "ClrB" );
        desc804.putObject( idType, idClrB, desc805 );
    var idAdjL = charIDToTypeID( "AdjL" );
    desc803.putObject( idUsng, idAdjL, desc804 );
executeAction( idMk, desc803, DialogModes.NO );
    return app.activeDocument.activeLayer;
}
function createHSVLayer(l,s)
{
    if(l==undefined) l=0;
     if(s==undefined) s=0;
    var idMk = charIDToTypeID( "Mk  " );
        var desc151 = new ActionDescriptor();
        var idnull = charIDToTypeID( "null" );
            var ref117 = new ActionReference();
            var idAdjL = charIDToTypeID( "AdjL" );
            ref117.putClass( idAdjL );
        desc151.putReference( idnull, ref117 );
        var idUsng = charIDToTypeID( "Usng" );
            var desc152 = new ActionDescriptor();
            var idType = charIDToTypeID( "Type" );
                var desc153 = new ActionDescriptor();
                var idpresetKind = stringIDToTypeID( "presetKind" );
                var idpresetKindType = stringIDToTypeID( "presetKindType" );
                var idpresetKindDefault = stringIDToTypeID( "presetKindDefault" );
                desc153.putEnumerated( idpresetKind, idpresetKindType, idpresetKindDefault );
                var idClrz = charIDToTypeID( "Clrz" );
                desc153.putBoolean( idClrz, false );
                
                var idAdjs = charIDToTypeID( "Adjs" );
        var list218 = new ActionList();
            var desc564 = new ActionDescriptor();
            var idH = charIDToTypeID( "H   " );
            desc564.putInteger( idH, 0 );
            var idStrt = charIDToTypeID( "Strt" );
            desc564.putInteger( idStrt, s );
            var idLght = charIDToTypeID( "Lght" );
            desc564.putInteger( idLght, l );
        var idHsttwo = charIDToTypeID( "Hst2" );
        list218.putObject( idHsttwo, desc564 );
    desc153.putList( idAdjs, list218 );
    
            var idHStr = charIDToTypeID( "HStr" );
            desc152.putObject( idType, idHStr, desc153 );
        var idAdjL = charIDToTypeID( "AdjL" );
        desc151.putObject( idUsng, idAdjL, desc152 );
    executeAction( idMk, desc151, DialogModes.NO );
    return app.activeDocument.activeLayer;
}


function createMask()
{
    var desc1 = new ActionDescriptor();
    desc1.putClass(cTID('Nw  '), cTID('Chnl'));
    var ref1 = new ActionReference();
    ref1.putEnumerated(cTID('Chnl'), cTID('Chnl'), cTID('Msk '));
    desc1.putReference(cTID('At  '), ref1);
    desc1.putEnumerated(cTID('Usng'), cTID('UsrM'), cTID('RvlA'));
    executeAction(cTID('Mk  '), desc1, dialogMode);
}

function disableMask()
{
var idsetd = charIDToTypeID( "setd" );
    var desc521 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref186 = new ActionReference();
        var idLyr = charIDToTypeID( "Lyr " );
        var idOrdn = charIDToTypeID( "Ordn" );
        var idTrgt = charIDToTypeID( "Trgt" );
        ref186.putEnumerated( idLyr, idOrdn, idTrgt );
    desc521.putReference( idnull, ref186 );
    var idT = charIDToTypeID( "T   " );
        var desc522 = new ActionDescriptor();
        var idUsrM = charIDToTypeID( "UsrM" );
        desc522.putBoolean( idUsrM, false );
    var idLyr = charIDToTypeID( "Lyr " );
    desc521.putObject( idT, idLyr, desc522 );
executeAction( idsetd, desc521, DialogModes.NO );    
}

function deleteMask()
{
var idDlt = charIDToTypeID( "Dlt " );
    var desc875 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref386 = new ActionReference();
        var idChnl = charIDToTypeID( "Chnl" );
        var idChnl = charIDToTypeID( "Chnl" );
        var idMsk = charIDToTypeID( "Msk " );
        ref386.putEnumerated( idChnl, idChnl, idMsk );
    desc875.putReference( idnull, ref386 );
executeAction( idDlt, desc875, DialogModes.NO );    
}

function colorOverlay()
{
    var desc1 = new ActionDescriptor();
    var ref1 = new ActionReference();
    ref1.putProperty(cTID('Prpr'), cTID('Lefx'));
    ref1.putEnumerated(cTID('Lyr '), cTID('Ordn'), cTID('Trgt'));
    desc1.putReference(cTID('null'), ref1);
    var desc2 = new ActionDescriptor();
    desc2.putUnitDouble(cTID('Scl '), cTID('#Prc'), 100);
    var desc3 = new ActionDescriptor();
    desc3.putBoolean(cTID('enab'), true);
    desc3.putEnumerated(cTID('Md  '), cTID('BlnM'), cTID('Nrml'));
    desc3.putUnitDouble(cTID('Opct'), cTID('#Prc'), 100);
    var desc4 = new ActionDescriptor();
    desc4.putDouble(cTID('Rd  '), 0);
    desc4.putDouble(cTID('Grn '), 0);
    desc4.putDouble(cTID('Bl  '), 0);
    desc3.putObject(cTID('Clr '), sTID("RGBColor"), desc4);
    desc2.putObject(cTID('SoFi'), cTID('SoFi'), desc3);
    desc1.putObject(cTID('T   '), cTID('Lefx'), desc2);
    executeAction(cTID('setd'), desc1, dialogMode);
}

function createBlur(blurValue)
{    
    var idGsnB = charIDToTypeID( "GsnB" );
        var desc128 = new ActionDescriptor();
        var idRds = charIDToTypeID( "Rds " );
        var idPxl = charIDToTypeID( "#Pxl" );
        desc128.putUnitDouble( idRds, idPxl, blurValue );
    executeAction( idGsnB, desc128, DialogModes.NO );
    
   
    
}

function processCastShadow()
{    
    var idGsnB = charIDToTypeID( "GsnB" );
   
    if(!castShadowBlurDesc)
    {
       
            var desc637 = new ActionDescriptor();
            var idRds = charIDToTypeID( "Rds " );
            var idPxl = charIDToTypeID( "#Pxl" );
            desc637.putUnitDouble( idRds, idPxl, 2 );
        castShadowBlurDesc = executeAction( idGsnB, desc637, DialogModes.ALL );
    }
    else
        
    executeAction( idGsnB, castShadowBlurDesc, DialogModes.NO );
    
   
    
}


function processReflection()
{
  var idGsnB = charIDToTypeID( "GsnB" );
  
    if(!reflBlurDesc)
    {
       
            var desc637 = new ActionDescriptor();
            var idRds = charIDToTypeID( "Rds " );
            var idPxl = charIDToTypeID( "#Pxl" );
            desc637.putUnitDouble( idRds, idPxl, 3.8 );
        reflBlurDesc = executeAction( idGsnB, desc637, DialogModes.ALL );
    }
    else
        
    executeAction( idGsnB, reflBlurDesc, DialogModes.NO );
   
}

function moveTo (theLayer, theGroup) {
// get index;
var ref = new ActionReference();
ref.putIdentifier( charIDToTypeID( "Lyr " ), theGroup );
var layerDesc = executeActionGet(ref);
var theIndex = layerDesc.getInteger(stringIDToTypeID("itemIndex"));
// =======================================================
var idmove = charIDToTypeID( "move" );
    var desc5 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref4 = new ActionReference();
        var idLyr = charIDToTypeID( "Lyr " );
        ref4.putIdentifier( idLyr, theLayer );
    desc5.putReference( idnull, ref4 );
    var idT = charIDToTypeID( "T   " );
        var ref5 = new ActionReference();
        var idLyr = charIDToTypeID( "Lyr " );
        ref5.putIndex( idLyr, theIndex - 1 );
    desc5.putReference( idT, ref5 );
    var idAdjs = charIDToTypeID( "Adjs" );
    desc5.putBoolean( idAdjs, false );
    var idVrsn = charIDToTypeID( "Vrsn" );
    desc5.putInteger( idVrsn, 5 );
executeAction( idmove, desc5, DialogModes.NO );
};

function moveLayerToLayerSet( ref1,ref2 ){ 
   var prevLayer = app.activeDocument.activeLayer;
   ref1.activate();
    var fromID = getLayerID();
    ref2.activate();
    var toID =  getLayerID();
    prevLayer.activate();
    moveTo(fromID,toID);
}

function getLayerID(){  
var ref = new ActionReference();  
ref.putEnumerated( charIDToTypeID('Lyr '),charIDToTypeID('Ordn'),charIDToTypeID('Trgt') );   
var desc = executeActionGet(ref);  
return desc.getInteger(stringIDToTypeID( 'layerID' ));  
}

function getLayerIndexByID(ID){  
var ref = new ActionReference();  
ref.putIdentifier( charIDToTypeID('Lyr '), ID );  
try{   
activeDocument.backgroundLayer;   
return executeActionGet(ref).getInteger(charIDToTypeID( "ItmI" ))-1;   
}catch(e){   
return executeActionGet(ref).getInteger(charIDToTypeID( "ItmI" ));   
}

}


function log(obj)
{
if (debug) 
try{   $.writeln("------");
	$.writeln(obj);
    $.writeln(obj.toSource());
	$.writeln("------");  
}catch(e){}
}