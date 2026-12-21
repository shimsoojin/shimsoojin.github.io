import os, sys, numpy as np, mujoco, PIL.Image as I
out, W, H, dur, mode, dist, lz, az = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]), sys.argv[5], float(sys.argv[6]), float(sys.argv[7]), float(sys.argv[8])
m = mujoco.MjModel.from_xml_path('/home/claude/no41/menag/unitree_g1/scene.xml')
m.vis.quality.offsamples = 8; m.vis.quality.shadowsize = 4096; m.vis.global_.offwidth = max(W, 640); m.vis.global_.offheight = max(H, 480)
d = mujoco.MjData(m); mujoco.mj_resetDataKeyframe(m, d, 0); base = d.qpos.copy()
J = {mujoco.mj_id2name(m, mujoco.mjtObj.mjOBJ_JOINT, j): m.jnt_qposadr[j] for j in range(m.njnt)}
UP = {"right_shoulder_pitch_joint": 0.25, "right_shoulder_roll_joint": -1.5, "right_shoulder_yaw_joint": -1.8}
sm = lambda x: 0.5 - 0.5 * np.cos(np.pi * np.clip(x, 0, 1))
def arm(t):
    """returns (raise 0..1, elbow sway) for the chosen mode"""
    if mode == 'loop':   # already raised, continuous wave (for title loop)
        return 1.0, 0.4 * np.sin(2 * np.pi * t / 0.8)
    if mode == 'critic': # raise, ONE stroke, hold (round 1) ... then several strokes from 2.3 s (round 2)
        r = sm(t / 0.6)
        if t < 0.6: return r, 0.0
        if t < 1.4: return 1.0, 0.4 * np.sin(2 * np.pi * (t - 0.6) / 0.8)
        if t < 2.45: return 1.0, 0.0
        return 1.0, 0.4 * np.sin(2 * np.pi * (t - 2.45) / 0.7)
cam = mujoco.MjvCamera(); cam.type = mujoco.mjtCamera.mjCAMERA_FREE; cam.lookat[:] = [0, 0, lz]; cam.distance = dist; cam.azimuth = az; cam.elevation = -4
r = mujoco.Renderer(m, height=H, width=W); os.makedirs(out, exist_ok=True)
for i in range(int(dur * 30)):
    t = i / 30; k, e = arm(t); q = base.copy()
    for n, v in UP.items(): q[J[n]] = base[J[n]] + k * (v - base[J[n]])
    q[J["right_elbow_joint"]] = base[J["right_elbow_joint"]] + k * (0.0 - base[J["right_elbow_joint"]]) + e
    q[J["left_shoulder_roll_joint"]] = base[J["left_shoulder_roll_joint"]] + 0.12
    d.qpos[:] = q; mujoco.mj_forward(m, d); r.update_scene(d, cam)
    I.fromarray(r.render()).save(f'{out}/{i+1:04d}.jpg', quality=93)
print('frames', int(dur * 30))
