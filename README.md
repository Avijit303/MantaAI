# Manta AI

**[Launch the live simulator](https://avijit303.github.io/MantaAI/)** · No installation required

[![Launch the Manta AI navigation tank](preview.png)](https://avijit303.github.io/MantaAI/)

Steer a virtual robotic ray through three underwater environments, or watch a small neural network steer it. Open index.html in a modern browser. No installation, server or external API is needed.

## Try it

- In Neural AI mode, click open water to set a beacon. Keep some clearance from walls and rocks. A new target appears after each capture.
- In Manual mode, hold A or D, the arrow keys, or either side of the tank on a touchscreen. The fins keep driving the ray forward.
- Compare different fin power settings and environments. Reset restarts the current tank. The sonar switch hides the beams without disabling the sensors.

## How it works

The controller in brain.js learns a synthetic steering rule from 32,000 deterministic training examples each time the page loads. Seven normalized proximity readings and a clipped target bearing pass through ten tanh hidden units and one steering output. Run node test.js to check the controller.

The simulator in tank.js casts rays against circles and walls. A geometric line-of-sight check reduces the influence of proximity readings when the target is reachable directly. A collision constraint protects the central body. Fin motion is procedural and the wings can overlap obstacles. The distance scale is 50 canvas units per simulated meter.

This is an educational model of reactive navigation. It does not simulate fluid dynamics or physical robot hardware. The controller can circle or get stuck in tight spaces. Move the target or use manual mode to help it out.
