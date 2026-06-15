var debug=false;
var scriptPath = File($.fileName).path;
if(File(scriptPath+"/debug.txt").exists) debug=true;


var dialogMode = DialogModes.NO;

var Layer = function(){}
var LayerSet = function(){}
var ArtLayer = function(){}
var Document = function(){}  



// Get the active document
var doc = app.activeDocument;

function layerExists(layerName) {
    // Loop through all layers to see if a layer with the specified name exists
    for (var i = 0; i < doc.layers.length; i++) {
        if (doc.layers[i].name.indexOf(layerName) !== -1) {
            return true;
        }
    }
    return false;
}

function createAndFillLayer(layerName, fillColor) {
    // Create a new layer
    var layer = doc.artLayers.add();
    layer.name = layerName;

    // Set the foreground color for filling
    app.foregroundColor.rgb.red = fillColor[0];
    app.foregroundColor.rgb.green = fillColor[1];
    app.foregroundColor.rgb.blue = fillColor[2];

    // Fill the new layer with the foreground color
    doc.activeLayer = layer;
    doc.selection.selectAll();
    doc.selection.fill(app.foregroundColor);
    doc.selection.deselect();
}

// Check for the "alpha" layer and create if necessary
if (!layerExists("alpha")) {
    createAndFillLayer("alpha", [255, 255, 255]);  // White
}

// Check for the "reflection" layer and create if necessary
if (!layerExists("reflection")) {
    createAndFillLayer("reflection", [0, 0, 0]);  // Black
}

// Check for the "refraction" layer and create if necessary
if (!layerExists("refraction")) {
    createAndFillLayer("refraction", [0, 0, 0]);  // Black
}

// Check for the "refractionfilter" layer and create if necessary
if (!layerExists("refractionfilter")) {
    createAndFillLayer("refractionfilter", [0, 0, 0]);  // Black
}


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
                   // createClippingMask();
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
try{
         var docRef = app.activeDocument;
         
         var allLayers = [];
         var layerDic = {ao:[]};
         
         for(var i=docRef.layers.length-1;i>=0;i--)
         {
                allLayers.push(docRef.layers[i]);
                if(docRef.layers[i].name.toLowerCase().indexOf("alpha")!=-1)
                    layerDic.alpha = docRef.layers[i];
                    else
                    if(docRef.layers[i].name.toLowerCase().indexOf("refractionfilter")!=-1)
                    layerDic.refractionfilter = docRef.layers[i];
                    else
                    if(docRef.layers[i].name.toLowerCase().indexOf("refraction")!=-1)
                    layerDic.refraction = docRef.layers[i];
                    else
                     if(docRef.layers[i].name.toLowerCase().indexOf("reflectionfilter")!=-1)
                    layerDic.reflectionfilter = docRef.layers[i];
                    else
                    if(docRef.layers[i].name.toLowerCase().indexOf("reflection")!=-1)
                    layerDic.reflection = docRef.layers[i];
                    else
                    if(docRef.layers[i].name.toLowerCase().indexOf("ambientocclusion")!=-1)
                    layerDic.ao.push(docRef.layers[i]);
         }
         //2 base render elements
         
         layerDic.alpha.activate();
         docRef.selection.selectAll();
         docRef.selection.copy();
         var currDate = new Date();
        
         
         var baseRenderSet = docRef.createLayerSet("BASE RENDER ELEMENTS","Vlt ");
         
          var baseSet = baseRenderSet.createLayerSet(currDate.toString());
          createMask();
          

var idslct = charIDToTypeID( "slct" );
    var desc652 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref256 = new ActionReference();
        var idChnl = charIDToTypeID( "Chnl" );
        var idChnl = charIDToTypeID( "Chnl" );
        var idMsk = charIDToTypeID( "Msk " );
        ref256.putEnumerated( idChnl, idChnl, idMsk );
    desc652.putReference( idnull, ref256 );
    var idMkVs = charIDToTypeID( "MkVs" );
    desc652.putBoolean( idMkVs, true );
executeAction( idslct, desc652, DialogModes.NO );
try{
docRef.paste();
}catch(e){}
          //copy alpha into mask
          disableMask();
          baseSet.activate();
         for(var i=0;i<allLayers.length;i++)
         try{
                allLayers[i].move(baseSet,ElementPlacement.INSIDE);
         }catch(e){}
         
         
        
      //1 background
      var backSet = docRef.createLayerSet("BACKGROUND","Bl  ");
      backSet.move(docRef,ElementPlacement.PLACEATEND);
      //move to end
      
        var hsLayer = createHSVLayer();
        
        var baseAdjSet = docRef.createLayerSet("BASE ADJUSTMENTS","Vlt ");
     //   hsLayer.move(backSet,ElementPlacement.INSIDE);
     var vegBackSet = docRef.createLayerSet("VEGETATION BACK","Grn ");
     createMask();
     
     
     var vegCutoutSet = vegBackSet.createLayerSet("VEGETATION BACK CUTOUT","Grn ");
     vegBackSet.activate();
     createBrC();
     createCurves();
     createLevels();
     
          
     createFillLayer();
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "Burn";
     docRef.activeLayer.blendMode = BlendMode.OVERLAY;
     deleteMask ();
     createFillLayer();
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "Dodge";
    docRef.activeLayer.blendMode = BlendMode.OVERLAY;
 deleteMask ();
     createHSVLayer();
     createClippingMask()
     createColorBalance();

    
    docRef.createLayerSet("COLOR & MATERIALS ADJUSTMENTS","Ylw ");
    docRef.createLayerSet("GROUND REFLECTION","Bl  ");
    
    var lightsSet = docRef.createLayerSet("LIGHTS LVLS + BURN DODGE 1","Ylw ");
    for(var a=0;a<layerDic.ao.length;a++)
    {
            var aoRef = layerDic.ao[a].duplicate(lightsSet,ElementPlacement.INSIDE);
            aoRef.activate();
            aoRef.blendMode = BlendMode.MULTIPLY;
            aoRef.opacity = 25;
            createMask();
          

var idslct = charIDToTypeID( "slct" );
    var desc652 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref256 = new ActionReference();
        var idChnl = charIDToTypeID( "Chnl" );
        var idChnl = charIDToTypeID( "Chnl" );
        var idMsk = charIDToTypeID( "Msk " );
        ref256.putEnumerated( idChnl, idChnl, idMsk );
    desc652.putReference( idnull, ref256 );
    var idMkVs = charIDToTypeID( "MkVs" );
    desc652.putBoolean( idMkVs, true );
executeAction( idslct, desc652, DialogModes.NO );
try{
docRef.paste();
}catch(e){}
lightsSet.activate();
    }
createLevels(false);
createCurves(false);
     
     
          
     createFillLayer(false);
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "Burn";
     docRef.activeLayer.blendMode = BlendMode.OVERLAY;
     deleteMask ();
     
     createFillLayer(false);
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "Dodge";
    docRef.activeLayer.blendMode = BlendMode.OVERLAY;
    deleteMask ();

    var refsSet = docRef.createLayerSet("GLASS REFRACTION","Bl  ");
    createMask();
         layerDic.refractionfilter.activate();
         docRef.selection.selectAll();
         docRef.selection.copy();
         
         
    refsSet.activate();     
    
var idslct = charIDToTypeID( "slct" );
    var desc652 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref256 = new ActionReference();
        var idChnl = charIDToTypeID( "Chnl" );
        var idChnl = charIDToTypeID( "Chnl" );
        var idMsk = charIDToTypeID( "Msk " );
        ref256.putEnumerated( idChnl, idChnl, idMsk );
    desc652.putReference( idnull, ref256 );
    var idMkVs = charIDToTypeID( "MkVs" );
    desc652.putBoolean( idMkVs, true );
executeAction( idslct, desc652, DialogModes.NO );
try{
docRef.paste();
}catch(e){}
refsSet.activate();  
var aoRef = layerDic.refraction.duplicate(refsSet,ElementPlacement.INSIDE);
            aoRef.activate();
var aoRef = layerDic.refraction.duplicate(refsSet,ElementPlacement.INSIDE);
            aoRef.activate();
            aoRef.blendMode = BlendMode.SCREEN;
            aoRef.opacity = 25;
            
            
                 createBrC(false);
     createCurves(false);
     createLevels(false);
     
          
     createFillLayer(false);
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "Burn";
     docRef.activeLayer.blendMode = BlendMode.OVERLAY;
     deleteMask ();
     createFillLayer(false);
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "Dodge";
    docRef.activeLayer.blendMode = BlendMode.OVERLAY;
 deleteMask ();
     createHSVLayer();
     createColorBalance(false);
     
    refsSet.visible = false;
    
    var refsSet = docRef.createLayerSet("PEOPLE GLASS","Rd  ");
    createMask();
    
var idslct = charIDToTypeID( "slct" );
    var desc652 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref256 = new ActionReference();
        var idChnl = charIDToTypeID( "Chnl" );
        var idChnl = charIDToTypeID( "Chnl" );
        var idMsk = charIDToTypeID( "Msk " );
        ref256.putEnumerated( idChnl, idChnl, idMsk );
    desc652.putReference( idnull, ref256 );
    var idMkVs = charIDToTypeID( "MkVs" );
    desc652.putBoolean( idMkVs, true );
executeAction( idslct, desc652, DialogModes.NO );
try{
docRef.paste();
}catch(e){}
    var cutoutSet = refsSet.createLayerSet("PEOPLE GLASS CUTOUT","Rd  ");
    createMask();
    refsSet.activate();
    
    createBrC();
     createCurves();
     createLevels();
     
          
     createFillLayer();
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "Burn";
     docRef.activeLayer.blendMode = BlendMode.OVERLAY;
     deleteMask ();
     createFillLayer();
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "Dodge";
    docRef.activeLayer.blendMode = BlendMode.OVERLAY;
 deleteMask ();
     createHSVLayer();
     createClippingMask();
     createColorBalance();
     
     var currLayer = layerDic.reflection.duplicate(cutoutSet,ElementPlacement.PLACEBEFORE);
   
      currLayer.opacity = 10;
      currLayer.activate();
     // createClippingMask();
     // currLayer.visible = false;
    refsSet.visible = false;
    
    
    var refsSet = docRef.createLayerSet("GLASS REFLECTION","Bl  ");
    
    createMask();
         layerDic.refractionfilter.activate(); //?refraction?
         docRef.selection.selectAll();
         docRef.selection.copy();
         
         
    refsSet.activate();     
    
var idslct = charIDToTypeID( "slct" );
    var desc652 = new ActionDescriptor();
    var idnull = charIDToTypeID( "null" );
        var ref256 = new ActionReference();
        var idChnl = charIDToTypeID( "Chnl" );
        var idChnl = charIDToTypeID( "Chnl" );
        var idMsk = charIDToTypeID( "Msk " );
        ref256.putEnumerated( idChnl, idChnl, idMsk );
    desc652.putReference( idnull, ref256 );
    var idMkVs = charIDToTypeID( "MkVs" );
    desc652.putBoolean( idMkVs, true );
executeAction( idslct, desc652, DialogModes.NO );
try{
docRef.paste();
}catch(e){}
refsSet.activate();  

var aoRef = layerDic.reflection.duplicate(refsSet,ElementPlacement.INSIDE);
            aoRef.activate();
            aoRef.opacity = 5;
var aoRef = layerDic.reflection.duplicate(refsSet,ElementPlacement.INSIDE);
            aoRef.activate();
            aoRef.blendMode = BlendMode.SCREEN;
            aoRef.opacity = 25;
            createMask();
            
            var aoRef = layerDic.reflection.duplicate(refsSet,ElementPlacement.INSIDE);
            aoRef.activate();
            aoRef.blendMode = BlendMode.OVERLAY;
            aoRef.opacity = 10;
            createMask();
            
            
    refsSet.visible = false;
    
    var refsSet = docRef.createLayerSet("PEOPLE","Rd  ");
    createMask();
    var cutoutSet = refsSet.createLayerSet("PEOPLE CUTOUT","Rd  ");
    createMask();
    
    refsSet.activate();

    createBrC();
     createCurves();
     createLevels();
     
          
     createFillLayer();
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "Burn";
     docRef.activeLayer.blendMode = BlendMode.OVERLAY;
     deleteMask ();
     createFillLayer();
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "Dodge";
    docRef.activeLayer.blendMode = BlendMode.OVERLAY;
 deleteMask ();
     createHSVLayer();
     createClippingMask()
     createColorBalance();
     
    refsSet.visible = false;
    
    var vegFrontSet = docRef.createLayerSet("VEGETATION FRONT","Grn ");
     createMask();
     var vegCutoutSet = vegFrontSet.createLayerSet("VEGETATION FRONT CUTOUT","Grn ");
     vegFrontSet.activate();

    createBrC();
     createCurves();
     createLevels();
     
          
     createFillLayer();
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "Burn";
     docRef.activeLayer.blendMode = BlendMode.OVERLAY;
     deleteMask ();
     createFillLayer();
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "Dodge";
    docRef.activeLayer.blendMode = BlendMode.OVERLAY;
 deleteMask ();
     createHSVLayer();
     createClippingMask()
     createColorBalance();
     
    vegFrontSet.visible = false;
    var refsSet = docRef.createLayerSet("LIGHTS LVLS + BURN DODGE 2","Ylw ");
    
        createFillLayer(false);
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "Burn";
     docRef.activeLayer.blendMode = BlendMode.OVERLAY;
     deleteMask ();
     createFillLayer(false);
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "Dodge";
    docRef.activeLayer.blendMode = BlendMode.OVERLAY;
 deleteMask ();
 
 createLevels(false);
createCurves(false);
 
    refsSet.visible = false;
    var refsSet = docRef.createLayerSet("FX (light rays, particles, rains, etc)","Orng");
    refsSet.visible = false;
    var refsSet = docRef.createLayerSet("REFS","Vlt ");
    refsSet.visible = false;
    docRef.createLayerSet("CHECK FILTERS","Vlt ");
    createChannelMixer();
    docRef.activeLayer.name = "B&W";
    
    createFillLayer(false,[255,0,0]);
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "SATURATION FILTER";
     docRef.activeLayer.blendMode = BlendMode.HUE;
     docRef.activeLayer.visible = false;
     deleteMask ();
     
        createFillLayer(false,[255,0,0]);
     docRef.activeLayer.rasterize(RasterizeType.ENTIRELAYER);
     docRef.activeLayer.name = "COLOUR FILTER";
     docRef.activeLayer.blendMode = BlendMode.LUMINOSITY;
     docRef.activeLayer.visible = false;
     deleteMask ();
     
     createHSVLayer(0,40);
     docRef.activeLayer.name = "EXTRA FILTER";
       docRef.activeLayer.visible = false;
       
       var idcollapseAllGroupsEvent = stringIDToTypeID( "collapseAllGroupsEvent" );
    var desc211 = new ActionDescriptor();
executeAction( idcollapseAllGroupsEvent, desc211, DialogModes.NO );

//baseRenderSet.activate();
baseSet.activate();
}catch(e){alert(e+": "+e.line)};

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