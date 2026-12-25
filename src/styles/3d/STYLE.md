# 3D

What happens inside a thing: an engine, a lock, a tooth, a house, a planet. A model built in code, printed on paper like a
cut-out and lit by nothing: flat bands of colour, ink lines, striped cut faces.

- **Build the model first and look at it from three sides** before any animation. Real proportions, looked up. Parts
  that touch must touch.
- **A cut-away is an object that ends at the cut**: a wall with half a hole in it and a striped plate (`cut`) on its
  face. Never slice a model open with a clipping plane: that leaves hollow shells.
- **Glass, water, air in a pipe:** `glass={0.3}` on a part makes it see-through, and what's behind it stays drawn. In front
  of a coloured wall or sky it reads best. A model that's mostly glass looks cleaner with `shadow={false}` on its `Stage`.
- **The light comes from the upper left of the usual view.** Turn the camera to the model's side and the faces you see go
  dark: past about 50°, give `Stage` the view's own `turn` as its `light` too, `light={70}`. Arrows, fire and other signs get `glow`, so that they keep their
  colour from everywhere.
- **Flat things over and under the model** (sky, clouds, dots of air, drops, rings, a glint on glass): a `Drawing` before or
  after the `Stage`. `useSpot(view)` says where a point of the model is on the frame, so that they stay on it. Many small
  things are quicker and cleaner this way than as balls.
- Two surfaces must not lie in the same plane, or they flicker: keep them 0.01 apart, or split them.
- The parts move by the mechanism's own rule, all from one number (an angle, a level), so that they always fit
  together. See how `engine.tsx` drives four pistons from one crank angle.
- Show the whole thing first, big. Go inside when the voice does, by moving `view`. Two or three names with `Pin`, no more.
- At 30 frames a second a wheel that turns too fast seems to stand still or go backwards: slow it down.
- **Cover:** the whole object, cut open, at the moment something happens (a flash, a jet, a drop), filling the lower two
  thirds.

Look at a movement with `npm run sheet <name> 4-8`.
