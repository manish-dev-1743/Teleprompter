// Bounds for each control. `step` is how much one keyboard press changes the value.
const LIMITS = {
  fontSize: { min: 1, max: 20, step: 0.5 },
  lineHeight: { min: 1, max: 5, step: 0.1 },
  speed: { min: 0, max: 20, step: 0.2 },
};

export default LIMITS;
