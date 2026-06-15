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

app.displayDialogs = DialogModes.NO;
myOldPrefs = app.preferences.rulerUnits;
app.preferences.rulerUnits = Units.INCHES;

try{
main();    
}catch(e){}

app.preferences.rulerUnits = myOldPrefs;

function main()
{
if(!app.documents.length) return;
var docRef = app.activeDocument;

var myGuides = [];
for(var i=0;i<docRef.guides.length;i++)
{
    var currGuide = docRef.guides[i];
    
    if(currGuide.direction == Direction.VERTICAL && (currGuide.coordinate.value==docRef.width.value/3 || currGuide.coordinate.value==docRef.width.value/3*2 ) )
    myGuides.push(currGuide);
    
        if(currGuide.direction == Direction.HORIZONTAL && (currGuide.coordinate.value==docRef.height.value/3 || currGuide.coordinate.value==docRef.height.value/3*2 ) )
    myGuides.push(currGuide);
}

if(myGuides.length==4)
{
for(var i=0;i<myGuides.length;i++)
myGuides[i].remove();
return;
    
}

docRef.guides.add(Direction.VERTICAL,docRef.width/3);
docRef.guides.add(Direction.VERTICAL,docRef.width/3*2);
docRef.guides.add(Direction.HORIZONTAL,docRef.height/3);
docRef.guides.add(Direction.HORIZONTAL,docRef.height/3*2);
}