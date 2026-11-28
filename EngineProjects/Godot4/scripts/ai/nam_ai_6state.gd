extends CharacterBody3D
# V21 Nam Chen-Xi 6-State AI Controller for Godot 4.x
# States: IDLE, PATROL, INVESTIGATE, SEARCH (Smart Search bounded queue), CHASE, RETURN_TO_PATROL

enum State { IDLE, PATROL, INVESTIGATE, SEARCH, CHASE, RETURN_TO_PATROL }
enum Difficulty { EASY, NORMAL, HARD }

@export var current_state: State = State.PATROL
@export var difficulty: Difficulty = Difficulty.NORMAL
@export var patrol_points: Array[Node3D] = []

var search_queue: Array[Vector3] = []
var last_seen_pos: Vector3 = Vector3.ZERO
var state_timer: float = 0.0

func notify_sound_event(origin: Vector3, base_radius: float) -> void:
	if current_state == State.CHASE:
		return
	var mult := 1.22 if difficulty == Difficulty.HARD else (0.80 if difficulty == Difficulty.EASY else 1.0)
	if global_position.distance_to(origin) <= base_radius * mult:
		current_state = State.INVESTIGATE
		last_seen_pos = origin
		state_timer = 6.5

func enter_smart_search(center_pos: Vector3) -> void:
	current_state = State.SEARCH
	search_queue.clear()
	var max_pts := 3 if difficulty == Difficulty.HARD else 2
	for pt in patrol_points:
		if search_queue.size() >= max_pts:
			break
		var d := center_pos.distance_to(pt.global_position)
		if d > 1.5 and d < 14.0 and abs(pt.global_position.y - center_pos.y) < 1.8:
			search_queue.append(pt.global_position)
	state_timer = 4.5
