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

var setName = "FX (light rays, particles, rains, etc)";

var Layer = function(){}
var LayerSet = function(){}
var ArtLayer = function(){}
var Document = function(){}  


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

try{
main();    
    }catch(e){}

function main()
{
    if(!app.documents.length) return;
    var docRef = app.activeDocument;
    var targetLayer = docRef.activeLayer;
     var mainSet = docRef.findLayerSetByName(setName);
     if(!mainSet)  return;    
     
     
     if(mainSet.layers.length>1)
        targetLayer.move(mainSet.layers[0],ElementPlacement.PLACEBEFORE);
        else
        targetLayer.moveToEnd(mainSet);
    
}