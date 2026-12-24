# The home page is the room, and one room carries across every page

Supersedes [0001](0001-room-is-an-entrance-not-the-home-page.md). The owner chose the room as the home page's world on 2026-11-05. On 2026-12-24 the owner rejected text panels over a 3D scene, whatever their colour, and approved a different form: the whole room seen from outside turns as the visitor scrolls, and the content is printed on the things in it. Projects run on the monitor, photos are in an album on the floor (a wall covered in prints was tried and rejected), notes and jobs are books on the shelf, and every attended event is a ticket on the floor.

The owner also asked for one feeling across the site and for seamless moves between pages. `MainLayout` therefore renders the room once for every page. The running scene survives page changes, shrinks into the header of the page being opened and turns to the matching wall. Every page stands on the same field with the same ink and the same bold letters. The owner chose orange as the main colour and blue as the second.

"Enter the room" still switches to the free-roam controls in place. `/room` was the full-screen entrance until 2026-12-25, when the owner asked for one room instead of a page that looks different: the address now redirects to the home page and goes in.

The constraints that led to 0001 still hold, so the site must keep them:

- Every section is plain HTML rendered on the server and readable with no WebGL.
- The live room never loads by itself under Save-Data, on a 2G connection or on a phone with little memory. A still stands in for it.
- Outside the home page it starts by itself only on desktop, after the page has settled.
- Motion off stops ambient movement and snaps the camera to the stop.

The cost is weight: every page carries the room's markup, and a desktop visitor who stays on a page downloads the scene. A docked room draws only while something moves, so reading a page costs nothing.
