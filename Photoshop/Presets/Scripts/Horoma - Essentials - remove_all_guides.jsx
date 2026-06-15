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


var id3 = charIDToTypeID( "Dlt " );
    var desc2 = new ActionDescriptor();
    var id4 = charIDToTypeID( "null" );
        var ref1 = new ActionReference();
        var id5 = charIDToTypeID( "Gd  " );
        var id6 = charIDToTypeID( "Ordn" );
        var id7 = charIDToTypeID( "Al  " );
        ref1.putEnumerated( id5, id6, id7 );
    desc2.putReference( id4, ref1 );
executeAction( id3, desc2, DialogModes.NO );