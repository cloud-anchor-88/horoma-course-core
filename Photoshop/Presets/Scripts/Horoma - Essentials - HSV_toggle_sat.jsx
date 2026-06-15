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

var currFilter = "SATURATION FILTER";

var filterVis = {
    "B&W":{
        "EXTRA FILTER":false,
        "COLOUR FILTER":false,
        "SATURATION FILTER":false,
        "B&W":true
        },
        "SATURATION FILTER":{
        "EXTRA FILTER":true,
        "COLOUR FILTER":true,
        "SATURATION FILTER":true,
        "B&W":false
        },
    "HUE FILTER":{
        "EXTRA FILTER":true,
        "COLOUR FILTER":true,
        "SATURATION FILTER":false,
        "B&W":false
        }
    };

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

try{
main();    
}catch(e){}


function main()
{
if(!app.documents.length) return;
var docRef = app.activeDocument;

var mainSet = docRef.findLayerSetByName("CHECK FILTERS");
     if(!mainSet)  return;
     
     var myLayers = {};
     var vis = 0;
     for(var prop in filterVis[currFilter])
     try{
            myLayers[prop] = mainSet.layers.getByName(prop);
            if(myLayers[prop].visible) vis++;
     }catch(e){}

    if(vis!=0)
    {
           for(var prop in  myLayers)
           myLayers[prop].visible = false;
           
           return;
    }

     for(var prop in filterVis[currFilter])
     try{
            myLayers[prop].visible = filterVis[currFilter][prop];
     }catch(e){}
}