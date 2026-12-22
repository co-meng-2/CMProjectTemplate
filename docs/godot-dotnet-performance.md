# Godot .NET: frame-time rules for new code

Rules every author of runtime code in a Godot .NET (C#) project follows so that hitches (frame spikes) do not come back. They come from a
lag hunt of 2026-11-18: .NET GC pauses from per-frame allocations, a screen that reloaded its scenes on every use, a level switch frozen by
one slow collision unit, a second collision a terrain addon kept on. A project's own document keeps its measured numbers, its recipes and
the names of its own classes that follow these rules.

**Budget.** A frame over about 100 ms is felt as lag. A new piece must not add a frame over 33 ms during gameplay, and nothing over 100 ms
anywhere (menus and loading screens included). One main-thread unit of work should stay under about 16 ms; when it cannot, it is split or
moved (rules 5-7).

## A. Per-frame code (`_Process`, `_PhysicsProcess`, UI refresh, per-tick server and client steps, input handlers)

1. **No Godot wrapper is created per frame.** A string literal passed where Godot wants a `StringName` or `NodePath`
   (`AddThemeColorOverride("font_color", ...)`, `Input.IsActionPressed("jump")`, `GetNode("Path")`, `Call`, `Emit`, `Set`) makes a new
   wrapper with a finalizer each call. Hold it in a `static readonly StringName` / `NodePath` field. Same for `Array`, `Dictionary`,
   `PhysicsRayQueryParameters3D`, `PhysicsShapeQueryParameters3D`, `Variant` boxing and `Callable` built in a loop: build once and reuse.
   Reuse a mutable object only when one thread uses it and the engine does not keep it.
2. **A UI value is written only when it changed.** Compare with the last applied value (text, colour, visibility, theme override,
   texture) and skip the write; never rebuild strings (`$"..."`, `string.Format`, a translation call) every frame just to assign them. A
   cache of derived text (key labels, translated lines, formatted numbers) lists its invalidation points in a comment: language change, key
   rebinding, the value it reads. A stale HUD is a bug, so each invalidation point has a test or a manual check.
3. **No allocating helpers in a hot path**: LINQ, `foreach` over a non-struct enumerator of a hot collection, `ToArray`/`ToList`, lambdas
   that capture, `InputMap.ActionGetEvents`, `GetChildren()`, `GetTree().GetNodesInGroup` every frame. Keep a list and update it when its
   source changes. A lookup that runs per actor per tick must not allocate.
4. **Say what a new per-frame callback allocates.** Measure it (the project's profiling switch: GC count and pause per collection,
   per-callback sections) before showing a piece to the user; the target is "no steady allocation" in the gameplay loop. Report a number if
   it is not zero.
4a. **No console line on a moment's frame.** A debug build flushes every `GD.Print` (3-13 ms a line measured, a long log 8-19 ms); a line
   printed at a game moment (a state change, a finish, a load's result, a measuring line) goes through one background printer that keeps
   the lines in order. `GD.PrintErr` and start-up lines stay as they are.

## B. Loading, building and first use

5. **Nothing is built or loaded for the first time during gameplay.** Scenes, materials, shaders, particles, SubViewports and characters
   are loaded, instantiated and readied once during a loading phase (a prewarm). A new effect or screen is added to the prewarm in the same
   change. A prewarm never draws into the player's view: its copies go into the tree hidden (`Visible = false`) for a few frames. Godot 4.4+
   (Forward+) compiles a 3D instance's pipelines for every pass it can need (colour, depth, shadow, transparent, next passes) on the first
   frame after the instance enters the scenario, visible or not (measured 2026-11-30: hidden copies leave the first real use as free of
   compiles as copies drawn in front of the camera). What the hidden step does not reach needs a real draw, and then only in an offscreen
   `SubViewport` with the main viewport's settings (MSAA, screen-space AA, glow, shadows), never in the player's camera: a 2D (canvas)
   item, an MSAA level other than the main viewport's, a material a script swaps in at run time.
6. **Prewarming without keeping is useless.** Do not load, instantiate and free the same scene again on every use (an effect that frees
   its scene when it ends reloads it next time). Keep the `PackedScene`s and materials (resources, never nodes) in a holder owned by the
   world: one per world, filled during loading, cleared in `_ExitTree`. A static field may hold a Godot object only with an
   `IsInstanceValid` check and a clear on world leave. Hold only what the current level needs; a cache must not grow with every level or
   kind that ever ran.
7. **Everything big goes through one staged loader**: reads on worker threads, the main-thread build in slices of a frame budget (8 ms
   worked), a big subtree fed in pieces. A unit that cannot be split is the floor of the hitch, so check the size of each unit of a new
   level or part: node creation, `Instantiate`, shader compilation and GPU upload run on the main thread only. A slice over its budget in
   the load log is a finding, not noise. Never call the physics server from a worker thread.
8. **Collision shapes are cheap to build.** A `HeightMapShape3D` is square (measured: a rectangular one took 600-800 ms to enter the
   physics space, the same surface padded to a square 25-32 ms; probably Jolt builds a non-square height field the slow way, not
   confirmed). Check the build time of any new big shape (trimesh, heightmap, thousands of convex shapes) and of a body entering the
   physics space.
9. **An addon that only draws never collides.** Turn the collision of a drawing addon (a terrain addon such as Terrain3D) off after its
   `ready`, because a setting made before the node is in the tree is ignored; check the effect with a ray or overlap query, not by reading
   the property.

## C. Working with the GC

10. **`GC.Collect` and pacers are not a fix.** Forced collection only splits the same cost into smaller pauses. Fix the allocation (rules
    1-3). A pacer may stay as a safety net only after it was measured on the heaviest real session (most players, longest run).
11. **Finalizable objects are the expensive garbage.** A pause grows with the number of Godot wrappers waiting for finalization, not with
    the bytes. Thirty thousand pending wrappers cost 10-35 ms; three thousand cost about 2 ms.

Measuring a change: a measurement, not a test (it may run before the user's confirm); its conditions: `C:\CM\Projects\docs\tests-and-measurements.md`
"Measurements".
