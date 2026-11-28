extends Node
# V22 Independent Touch Index Controller for Godot 4 Mobile (Android / iOS / Web)
# Tracks joy_touch_index, look_touch_index, and sprint_touch_index independently.

var joy_touch_index: int = -1
var look_touch_index: int = -1
var sprint_touch_index: int = -1
var joy_vector: Vector2 = Vector2.ZERO
