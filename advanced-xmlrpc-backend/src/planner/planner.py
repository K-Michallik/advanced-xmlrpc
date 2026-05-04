"""Simulated vision pick planner.

Returns deterministic pick plans based on profile_id so the sample is
reproducible.  All pose data is returned as a list of 6 floats
(not a URScript pose) because XML-RPC has no pose wire type.
The generated URScript must reconstruct poses explicitly:

    target = p[plan.target_pose[0], plan.target_pose[1], ..., plan.target_pose[5]]
"""

import math

PROFILES = {
    1: {
        "target_pose": [0.0, -0.3, 0.4, 0.0, math.pi, 0.0],
        "approach_pose": [0.0, -0.3, 0.5, 0.0, math.pi, 0.0],
        "quality": 0.95,
        "speed": 0.25,
        "acceleration": 1.2,
    },
    2: {
        "target_pose": [0.2, -0.4, 0.35, 0.0, math.pi, 0.0],
        "approach_pose": [0.2, -0.4, 0.50, 0.0, math.pi, 0.0],
        "quality": 0.88,
        "speed": 0.15,
        "acceleration": 0.8,
    },
    3: {
        "target_pose": [-0.15, -0.35, 0.3, 0.0, math.pi, 0.0],
        "approach_pose": [-0.15, -0.35, 0.45, 0.0, math.pi, 0.0],
        "quality": 0.72,
        "speed": 0.10,
        "acceleration": 0.6,
    },
}


class Planner:
    def __init__(self):
        self._call_count = 0

    def plan_pick(self, profile_id: int, min_quality: float, max_offset_m: float) -> dict:
        """Return a pick plan for the given profile.

        Args:
            profile_id:    Which simulated profile to use (1, 2, or 3).
            min_quality:   Minimum acceptable quality score (0.0–1.0).
            max_offset_m:  Maximum allowed positional offset in metres.

        Returns:
            dict with keys: ok, message, target_pose, approach_pose,
                            quality, speed, acceleration
        """
        self._call_count += 1
        profile = PROFILES.get(profile_id)

        if profile is None:
            return {
                "ok": False,
                "message": f"Unknown profile_id {profile_id}",
                "target_pose": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
                "approach_pose": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
                "quality": 0.0,
                "speed": 0.0,
                "acceleration": 0.0,
            }

        quality = profile["quality"]
        if quality < min_quality:
            return {
                "ok": False,
                "message": f"Quality {quality:.2f} below threshold {min_quality:.2f}",
                "target_pose": profile["target_pose"],
                "approach_pose": profile["approach_pose"],
                "quality": quality,
                "speed": profile["speed"],
                "acceleration": profile["acceleration"],
            }

        print(
            f"[plan_pick] profile={profile_id} quality={quality:.2f} "
            f"call_count={self._call_count}"
        )

        return {
            "ok": True,
            "message": "Target accepted",
            "target_pose": profile["target_pose"],
            "approach_pose": profile["approach_pose"],
            "quality": quality,
            "speed": profile["speed"],
            "acceleration": profile["acceleration"],
        }

    def get_status(self) -> dict:
        """Return server health / call count."""
        return {
            "ok": True,
            "call_count": self._call_count,
        }
