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

try{
main();    
}catch(e){}

function main()
{
if(!app.documents.length) return;
var docRef = app.activeDocument;

var allSmartLayers = GetSelectedLayersIndex();
		 
        for(var i=0;i<allSmartLayers.length;i++)
            try{
				SelectLayerByIndex(allSmartLayers[i]);
                 var currLayer = docRef.activeLayer;
				if(currLayer.kind==LayerKind.SMARTOBJECT) continue;
                
                var idnewPlacedLayer = stringIDToTypeID( "newPlacedLayer" );
executeAction( idnewPlacedLayer, undefined, DialogModes.NO );
				
                }catch(e){}
}

function SelectLayerByIndex( index, add )
    {
        add == undefined ? add = false : add = true;
        var ref = new ActionReference();
        ref.putIndex(charIDToTypeID("Lyr "), index );
        var desc = new ActionDescriptor();
        desc.putReference(charIDToTypeID( "null" ), ref );
        if ( add ) desc.putEnumerated( stringIDToTypeID( "selectionModifier" ), stringIDToTypeID( "selectionModifierType" ), stringIDToTypeID( "addToSelection" ) );
        desc.putBoolean( charIDToTypeID( "MkVs" ), false );
        try
        {
            executeAction( charIDToTypeID( "slct" ), desc, DialogModes.NO );
        }
        catch(e)
        {
            alert( e.message );   
        }
    }

    function GetSelectedLayersIndex()
    {
        var selectedLayers = new Array;
        var ref = new ActionReference();
        ref.putEnumerated( charIDToTypeID("Dcmn"), charIDToTypeID("Ordn"), charIDToTypeID("Trgt") );
        var desc = executeActionGet( ref );
        try
        {
           activeDocument.backgroundLayer;
           var mod = 1;
        }
        catch(e)
        {
            var mod = 0;
        }
        if ( desc.hasKey( stringIDToTypeID( 'targetLayers' ) ) )
        {
            desc = desc.getList( stringIDToTypeID( 'targetLayers' ));
            var c = desc.count
            var selectedLayers = new Array();
            for( var i = 0; i < c; i++ )
            {         
                selectedLayers.push( desc.getReference( i ).getIndex() + 1 - mod );
            }
        }
        else
        {
            var ref = new ActionReference();
            ref.putProperty( charIDToTypeID( "Prpr" ) , charIDToTypeID( "ItmI" ) );
            ref.putEnumerated( charIDToTypeID( "Lyr " ), charIDToTypeID( "Ordn" ), charIDToTypeID( "Trgt" ) );
            selectedLayers.push( executeActionGet(ref).getInteger(charIDToTypeID( "ItmI" ) ) - mod );
        }
       return selectedLayers;
    }