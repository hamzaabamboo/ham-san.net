# The home page is the room, and one room carries across every page

Supersedes [0001](0001-room-is-an-entrance-not-the-home-page.md). The owner chose the room as the home page's world on 2026-11-05. On 2026-12-24 the owner rejected text panels over a 3D scene. The whole room turns as the visitor scrolls, and the content appears on its objects. Projects run on the monitor, photos stay in an album by the camera, and notes and jobs are books on the shelf. Penlights and an LED board show the event history. Tickets stay in their box. The owner rejected a wall covered in prints and falling tickets.

The owner also asked for one feeling across the site and for seamless moves between pages. `MainLayout` therefore renders the room once for every page. The running scene survives page changes, shrinks into the header of the page being opened and turns to the matching wall. Every page stands on the same field with the same ink and the same bold letters. The owner chose orange as the main colour and blue as the second.

"Enter the room" still switches to the free-roam controls in place. `/room` was the full-screen entrance until 2026-12-25, when the owner asked for one room instead of a page that looks different: the address now redirects to the home page and goes in.

The constraints that led to 0001 still hold, so the site must keep them:

- Every section is plain HTML rendered on the server and readable with no WebGL.
- The live room never loads by itself under Save-Data, on a 2G connection or on a phone with little memory. A still stands in for it.
- Pages with a room corner can start the scene on phones too. A visitor saving data can still enter on demand. A confirmed graphics failure hides entry points until recovery so they cannot take the visitor away from the current page.
- Motion off stops ambient movement and snaps the camera to the stop.

Pages share the room's markup. A docked room draws only while something moves and stops when it leaves the viewport.

## December 2026 · Phone introductions

Home and About used to repeat the same job description. Both now introduce Ham through the room. [Home](../design/pages/home.md) gives visitors two starting points, the monitor for projects and the album for photography. The header still opens full pages. On short phones the room comes first. [About](../design/pages/about.md) uses LLerNote as a concrete example before the work history. Desktop and embedded introductions stay as they were.
