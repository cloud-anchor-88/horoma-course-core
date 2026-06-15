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

var createReflection = false;
var addAdjustmentLayer = false;

var trDesc = undefined;
var reflBlurDesc = undefined;
var castShadowBlurDesc = undefined;


var dialogMode = DialogModes.NO;
var allControls = [];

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

Document.prototype.createLayerSet = function(layerName)
{       
    var result = this.layerSets.add();
    result.name = layerName;
    return result;
}

LayerSet.prototype.createLayerSet = function(layerName)
{       
    var result = this.layerSets.add();
    result.name = layerName;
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

function processLayerSet(setName)
{
    var docRef = app.activeDocument;
    
     var mainSet = docRef.findLayerSetByName(setName);
     if(!mainSet)  return;
     
    var cutoutSet = mainSet.findLayerSetByName(setName+" CUTOUT");
     if(!cutoutSet)  return;
    
    var tmpLayer = mainSet.artLayers.add();
    tmpLayer.moveToEnd(mainSet);
    
     var castShadowsSet  = mainSet.createLayerSet(setName+" CAST SHADOWS");
           castShadowsSet.activate();
            castShadowsSet.opacity = 75;
             colorOverlay();
             
     
castShadowsSet.move(tmpLayer,ElementPlacement.PLACEBEFORE);
tmpLayer.remove();

           var hsvLayer = undefined;
           
            if(addAdjustmentLayer)
            {
                    createHSVLayer(-50);
                    var hsvLayer = docRef.activeLayer;
                    hsvLayer.invert();
                    hsvLayer.name = "contact shadow";
                    hsvLayer.move(castShadowsSet,ElementPlacement.PLACEBEFORE);
                    createClippingMask();
           }
    
        
        var reflectionsSet;
        
        if(createReflection)
        {
            reflectionsSet = mainSet.createLayerSet(setName+" REFLECTIONS");
           reflectionsSet.activate();
           reflectionsSet.opacity = 75;

           
            reflectionsSet.move(cutoutSet,ElementPlacement.PLACEAFTER);
           
            createHSVLayer();
                    var hsvLayer = docRef.activeLayer;
                    //hsvLayer.name = "...";
                    hsvLayer.move(reflectionsSet,ElementPlacement.PLACEBEFORE);
                    createClippingMask();
        
        }
 
           
       
        
    /*
        createHSVLayer();
        var hsvLayer = docRef.activeLayer;
        hsvLayer.move(peopleSet,ElementPlacement.PLACEBEFORE);
        createClippingMask();
        
         if(createReflection)
        {
        createHSVLayer();
        var hsvLayer = docRef.activeLayer;
        hsvLayer.move(reflectionsSet,ElementPlacement.PLACEBEFORE);
        createClippingMask();
    }
    */

    var allLayers = cutoutSet.layers;
       
    //cast shadow default transform values
        var desc562 = new ActionDescriptor();
        var idnull = charIDToTypeID( "null" );
            var ref430 = new ActionReference();
            var idLyr = charIDToTypeID( "Lyr " );
            var idOrdn = charIDToTypeID( "Ordn" );
            var idTrgt = charIDToTypeID( "Trgt" );
            ref430.putEnumerated( idLyr, idOrdn, idTrgt );
        desc562.putReference( idnull, ref430 );
        var idFTcs = charIDToTypeID( "FTcs" );
        var idQCSt = charIDToTypeID( "QCSt" );
        var idQcsfour = charIDToTypeID( "Qcs4" );
        desc562.putEnumerated( idFTcs, idQCSt, idQcsfour );
        var idOfst = charIDToTypeID( "Ofst" );
            var desc563 = new ActionDescriptor();
            var idHrzn = charIDToTypeID( "Hrzn" );
            var idPxl = charIDToTypeID( "#Pxl" );
            desc563.putUnitDouble( idHrzn, idPxl, 0.000000 );
            var idVrtc = charIDToTypeID( "Vrtc" );
            var idPxl = charIDToTypeID( "#Pxl" );
            desc563.putUnitDouble( idVrtc, idPxl, 0.000000 );
        var idOfst = charIDToTypeID( "Ofst" );
        desc562.putObject( idOfst, idOfst, desc563 );
        var idHght = charIDToTypeID( "Hght" );
        var idPrc = charIDToTypeID( "#Prc" );
        desc562.putUnitDouble( idHght, idPrc, 50.000000 );
        var idSkew = charIDToTypeID( "Skew" );
            var desc564 = new ActionDescriptor();
            var idHrzn = charIDToTypeID( "Hrzn" );
            var idAng = charIDToTypeID( "#Ang" );
            desc564.putUnitDouble( idHrzn, idAng, -40.000000 );
            var idVrtc = charIDToTypeID( "Vrtc" );
            var idAng = charIDToTypeID( "#Ang" );
            desc564.putUnitDouble( idVrtc, idAng, 0.000000 );
        var idPnt = charIDToTypeID( "Pnt " );
        desc562.putObject( idSkew, idPnt, desc564 );
        var idIntr = charIDToTypeID( "Intr" );
        var idIntp = charIDToTypeID( "Intp" );
        var idBcbc = charIDToTypeID( "Bcbc" );
        desc562.putEnumerated( idIntr, idIntp, idBcbc );
    
    
   
    
    for(var i=0;i<allLayers.length;i++)
    {
        var currLayer = allLayers[i];
        
       var castShadowRef = currLayer.duplicate(castShadowsSet,ElementPlacement.INSIDE);

       castShadowRef.activate();
       castShadowRef.resize(100,-100,AnchorPosition.BOTTOMCENTER);
       if(!trDesc)
           trDesc = executeAction(cTID('Trnf'), desc562, DialogModes.ALL);  
       else
           executeAction(cTID('Trnf'), trDesc, DialogModes.NO);
       
       //castShadowRef.translate(currLayer.bounds[2].value-castShadowRef.bounds[2].value,currLayer.bounds[3].value-castShadowRef.bounds[1].value);
       
       castShadowRef.name = currLayer.name+" Cast Shadow";  
     processCastShadow();  
    
      

    
       if(createReflection)
       {
      var reflectionRef = currLayer.duplicate(reflectionsSet,ElementPlacement.INSIDE);
      reflectionRef.activate();
      reflectionRef.resize(100,-100,AnchorPosition.BOTTOMCENTER);
      reflectionRef.name = currLayer.name+" Reflection";
      processReflection();    
      reflectionRef.link(currLayer);  
          }
          
           castShadowRef.link(currLayer);
          
    }//layers loop
}

function main()
{
    if(!app.documents.length) return;

var testSet = app.activeDocument.findLayerSetByName("VEGETATION FRONT CAST SHADOWS");
     if(testSet) {alert("hierarchy already exists"); return;}
     
     var testSet = app.activeDocument.findLayerSetByName("VEGETATION BACK CAST SHADOWS");
     if(testSet) {alert("hierarchy already exists"); return;}
     
//"VEGETATION FRONT CAST SHADOWS" or "VEGETATION BACK CAST SHADOWS"
        
    processLayerSet("VEGETATION FRONT");
    processLayerSet("VEGETATION BACK");
    
    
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

function createHSVLayer(l)
{
    if(l==undefined) l=0;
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
            desc564.putInteger( idStrt, 0 );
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
/*
function mainDialog()
 {

    this.validateSettings = function()
    {
        
        var validated = true;
		
		

        if (validated)
        {
            for(var i=0;i<allControls.length;i++)
                gSettings[allControls[i].param] = allControls[i].getValue();
                
			
        }
		
		
        return validated;
    }

    this.restoreSavedSettings = function(ss)
    {
        if(!ss) return;
        for(var i=0;i<allControls.length;i++)
        {
            allControls[i].setValue(ss[allControls[i].param]);
        }
     
    }


    var dlg = new Window('dialog', 'Create shadows');

    var d = dlg;

    d.orientation = 'row';
    d.alignChildren = 'top';

	d.c1=d.add('group');    
	d.c1.orientation = 'column';
    d.c1.alignChildren = 'fill';


	
    

	var gr2 = d.c1.add('group');
	gr2.orientation = 'row';
	gr2.alignChildren = 'left';

   
    
    var st = gr2.add('statictext', undefined, 'Cast shadow blur:');
    st.characters = 20;
    
       var castShadowBlurEdit = gr2.add('edittext');
	   castShadowBlurEdit.param = "castShadowBlur";
	   castShadowBlurEdit.setValue(2);
	   allControls.push(castShadowBlurEdit);


    castShadowBlurEdit.characters = 4;
	castShadowBlurEdit.minimumSize.width = 50;
    
	var gr2 = d.c1.add('group');
	gr2.orientation = 'row';
	gr2.alignChildren = 'left';

   
    
    var st = gr2.add('statictext', undefined, 'Reflection blur:');
    st.characters = 20;
    
       var reflectionBlurEdit = gr2.add('edittext');
	   reflectionBlurEdit.param = "reflectionBlur";
	   reflectionBlurEdit.setValue(3.8);
	   allControls.push(reflectionBlurEdit);


    reflectionBlurEdit.characters = 4;
	reflectionBlurEdit.minimumSize.width = 50;
	
	var gr2 = d.c1.add('group');
	gr2.orientation = 'row';
	gr2.alignChildren = 'left';
	
    var createReflectionCheckbox = gr2.add('checkbox',undefined,"Create reflections");
	createReflectionCheckbox.param="createReflection";
	createReflectionCheckbox.setValue(true);
	allControls.push(createReflectionCheckbox);
	
    
    d.c2 = d.add('group');
    d.c2.margins = 5;
    d.c2.orientation = 'column';
    d.c2.alignChildren = 'fill';
    var okButton = d.c2.add('button', undefined, 'Process', {
        name: 'ok'
    });
    var cancelButton = d.c2.add('button', undefined, 'Cancel', {
        name: 'cancel'
    });
    


    cancelButton.onClick = function()
    {  
		 
        d.close(cancelButtonID);
        
    }

    okButton.onClick = function()
    {
    
        if (validateSettings())
        {
            currentSettingsFile.open("w");
    currentSettingsFile.write(gSettings.toSource());
    currentSettingsFile.close();   
    d.close(okButtonID);
         }
        
    }





    this.restoreSavedSettings(gSettings);
    

    return d.show();

}
*/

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