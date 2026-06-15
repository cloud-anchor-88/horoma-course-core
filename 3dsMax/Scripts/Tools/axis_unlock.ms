-- The present script is part of the package included in the course From The Ground Up by Horoma Studio
-- You can use and abuse it in order to make it fit better into your workflow, but you are not allowed to resell it in any way to the rest of the archviz community. 
-- Should you find a bug or come up with a better version, feel free to get back to me so that we can make this whole script package better and more useful for the rest of the community.

(
    with animate off
    with redraw off
    for obj in selection do
    (
        setTransformLockFlags obj #none
    )
)
